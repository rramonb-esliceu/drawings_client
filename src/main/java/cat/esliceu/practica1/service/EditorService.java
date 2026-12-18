package cat.esliceu.practica1.service;

import cat.esliceu.practica1.model.Drawing;
import cat.esliceu.practica1.model.DrawingVersion;
import cat.esliceu.practica1.model.User;
import cat.esliceu.practica1.repo.DrawingRepo;
import cat.esliceu.practica1.repo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class EditorService {
    @Autowired
    DrawingRepo drawingRepo;
    @Autowired
    UserRepo userRepo;
    @Autowired
    PermissionService permissionService;

    public Drawing obtenirDibuix(int id){
        Drawing dibuix = drawingRepo.findById(id);
        if (dibuix != null) {
            return dibuix;
        }
        return null;
    }
    @Transactional
    public int desarDibuix(int id, String username, String nom, int amplada, int alcada, String formes) {
        List<String> formesList = textALlista(formes);
        if (id == 0) {
            return crearDibuix(username, nom, amplada, alcada, formesList);
        }
        return editarDibuix(id, username, nom, amplada, alcada, formesList);
    }

    private List<String> textALlista(String formes) {
        if (formes.isEmpty()) {
            return new ArrayList<>();
        }
        String[] parts = formes.split("###");
        ArrayList<String> llista = new ArrayList<>();
        for (String part : parts) {
            llista.add(part);
        }
        return llista;
    }

    private int crearDibuix(String username, String nom, int amplada, int alcada, List<String> formes) {
        LocalDateTime ara = LocalDateTime.now();
        User u = userRepo.findByUsername(username);
        Drawing nou = new Drawing(0, nom, ara, ara, u, formes, amplada, alcada);
        drawingRepo.save(nou);
        return nou.getId();
    }

    private int editarDibuix(int id, String username, String nom, int amplada, int alcada, List<String> formes) {
        Drawing d = drawingRepo.findById(id);
        if (!potEditar(d, username)) {
            return 0;
        }
        if (!hiHaCanvis(d, nom, amplada, alcada, formes)) {
            return id;
        }
        drawingRepo.saveVersion(id);
        aplicarCanvis(d, nom, amplada, alcada, formes);
        drawingRepo.save(d);
        return id;
    }

    private boolean potEditar(Drawing d, String username) {
        if (d == null || permissionService.isTrashedFor(d, username)) {
            return false;
        }
        return permissionService.canWrite(d, username);
    }

    private boolean hiHaCanvis(Drawing d, String nom, int amplada, int alcada, List<String> formes) {
        return !formes.equals(d.getFormes())
                || !nom.equals(d.getNom())
                || amplada != d.getAmplada()
                || alcada != d.getAlcada();
    }

    private void aplicarCanvis(Drawing d, String nom, int amplada, int alcada, List<String> formes) {
        d.setNom(nom);
        d.setAmplada(amplada);
        d.setAlcada(alcada);
        d.setFormes(formes);
        d.setDataModificacio(LocalDateTime.now());
    }

    public List<DrawingVersion> obtenirVersions(int id, String username) {
        Drawing d = drawingRepo.findById(id);
        if (d == null || !permissionService.canRead(d, username)) {
            return new ArrayList<>();
        }
        return drawingRepo.findVersions(id);
    }

    @Transactional
    public boolean restaurarVersio(int id, int versionId, String username) {
        Drawing d = drawingRepo.findById(id);
        DrawingVersion v = drawingRepo.findVersion(versionId);

        if (!potEditar(d, username) || !versioValida(v, id)) {
            return false;
        }
        if (hiHaCanvis(d, v.getNom(), v.getAmplada(), v.getAlcada(), v.getFormes())) {
            drawingRepo.saveVersion(id);
            aplicarCanvis(d, v.getNom(), v.getAmplada(), v.getAlcada(), new ArrayList<>(v.getFormes()));
            drawingRepo.save(d);
        }
        return true;
    }

    private boolean versioValida(DrawingVersion v, int id) {
        if (v == null) {
            return false;
        }
        if (v.getDrawingId() == id) {
            return true;
        } else {
            return false;
        }
    }

    @Transactional
    public int copiarVersio(int id, int versionId, String username) {
        Drawing d = drawingRepo.findById(id);
        DrawingVersion v = drawingRepo.findVersion(versionId);

        if (d == null || permissionService.isTrashedFor(d, username)
                || !permissionService.canRead(d, username) || !versioValida(v, id)) {
            return 0;
        }
        User propietari = userRepo.findByUsername(username);
        if (propietari == null) {
            return 0;
        }

        String nom = v.getNom() + " (còpia)";
        if (nom.length() > 100) {
            nom = nom.substring(0, 100);
        }
        LocalDateTime ara = LocalDateTime.now();
        Drawing copia = new Drawing(0, nom, ara, ara, propietari, new ArrayList<>(v.getFormes()), v.getAmplada(), v.getAlcada());
        drawingRepo.save(copia);
        return copia.getId();
    }
}
