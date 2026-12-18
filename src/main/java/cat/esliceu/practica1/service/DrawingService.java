package cat.esliceu.practica1.service;

import cat.esliceu.practica1.model.Access;
import cat.esliceu.practica1.model.Drawing;
import cat.esliceu.practica1.model.Permis;
import cat.esliceu.practica1.model.User;
import cat.esliceu.practica1.repo.DrawingRepo;
import cat.esliceu.practica1.repo.ShareRepo;
import cat.esliceu.practica1.repo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DrawingService {
    @Autowired
    PermissionService permissionService;
    @Autowired
    DrawingRepo drawingRepo;
    @Autowired
    UserRepo userRepo;
    @Autowired
    ShareRepo shareRepo;

    public List<Drawing> mostrarDibuixos(String username, boolean soloMeus) {
        List<Drawing> visibles = drawingRepo.findVisibleFor(username);
        List<Drawing> resultat = new ArrayList<>();
        for (Drawing d : visibles) {
            Access access = permissionService.accessFor(d, username);
            if (soloMeus && access != Access.OWNER) {
                continue;
            }
            d.setAccess(access);
            resultat.add(d);
        }
        return resultat;
    }

    public void borrarDibuix(int id, String username){
        Drawing d = drawingRepo.findById(id);
        if (d != null && permissionService.isOwner(d, username)) {
            drawingRepo.setTrash(id, true);
        }
    }

    public List<Drawing> mostrarPaperera(String username) {
        return drawingRepo.findTrashOf(username);
    }

    public void restaurarDibuix(int id, String username) {
        Drawing d = drawingRepo.findById(id);
        if (d != null && d.isInTrash() && permissionService.isOwner(d, username)) {
            drawingRepo.setTrash(id, false);
        }
    }

    public void eliminarDefinitivament(int id, String username) {
        Drawing d = drawingRepo.findById(id);
        if (d != null && d.isInTrash() && permissionService.isOwner(d, username)) {
            drawingRepo.delete(id);
        }
    }

    public void compartir(int id, String owner, String destinatari, Permis permis) {
        Drawing d = drawingRepo.findById(id);
        if (d == null || d.isInTrash() || !permissionService.isOwner(d, owner)) return;
        if (destinatari.equals(owner) || userRepo.findByUsername(destinatari) == null) return;
        shareRepo.share(id, destinatari, permis);
    }

    public void canviarPublic(int id, String owner, boolean isPublic) {
        Drawing d = drawingRepo.findById(id);
        if (d != null && !d.isInTrash() && permissionService.isOwner(d, owner)) {
            drawingRepo.setPublic(id, isPublic, Permis.READ);
        }
    }

    public boolean copiarDibuix(int id, String username) {
        Drawing original = drawingRepo.findById(id);
        if (original == null || permissionService.isTrashedFor(original, username) || !permissionService.canRead(original, username)) {
            return false;
        }
        User propietari = userRepo.findByUsername(username);
        if (propietari == null) return false;

        String nom = original.getNom() + " (còpia)";
        if (nom.length() > 100) {
            nom = nom.substring(0, 100);
        }
        LocalDateTime ara = LocalDateTime.now();
        Drawing copia = new Drawing(0, nom, ara, ara, propietari,
                new ArrayList<>(original.getFormes()), original.getAmplada(), original.getAlcada());
        drawingRepo.save(copia);
        return true;
    }

    public void desvincular(int id, String username) {
        Drawing d = drawingRepo.findById(id);
        if (d == null || permissionService.isOwner(d, username)) {
            return;
        }
        shareRepo.unshare(id, username);
    }
}
