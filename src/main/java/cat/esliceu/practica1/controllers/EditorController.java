package cat.esliceu.practica1.controllers;

import cat.esliceu.practica1.model.Access;
import cat.esliceu.practica1.model.Drawing;
import cat.esliceu.practica1.model.DrawingVersion;
import cat.esliceu.practica1.service.EditorService;
import cat.esliceu.practica1.service.PermissionService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Controller
public class EditorController {
    @Autowired
    EditorService editorService;
    @Autowired
    PermissionService permissionService;

    @GetMapping("/editor/nou")
    public String nouDibuix(Model model){
        model.addAttribute("esPropietari", true);
        model.addAttribute("potEscriure", true);
        model.addAttribute("id", 0);
        return "editor";
    }
    @GetMapping("/editor/{id}")
    public String editarDibuix(@PathVariable int id, @SessionAttribute("username") String username, Model model){
        Drawing dibuix = editorService.obtenirDibuix(id);
        if (dibuix == null){
            return "redirect:/llista";
        }
        Access access = permissionService.accessFor(dibuix, username);
        if (access == Access.NONE || permissionService.isTrashedFor(dibuix, username)) {
            return "redirect:/llista";
        }
        model.addAttribute("esPropietari", access == Access.OWNER);
        model.addAttribute("potEscriure", access == Access.OWNER || access == Access.WRITE);
        model.addAttribute("dibuix", dibuix);
        model.addAttribute("id", dibuix.getId());
        return "editor";
    }
    @PostMapping("/editor/autodesa")
    @ResponseBody
    public int autodesarDibuix(@SessionAttribute("username") String username, @RequestParam int id, @RequestParam String nom, @RequestParam int amplada, @RequestParam int alcada, @RequestParam String formes) {
        return editorService.desarDibuix(id, username, nom, amplada, alcada, formes);
    }

    private static final DateTimeFormatter FORMAT_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");

    private String formatData(LocalDateTime data) {
        return data == null ? "" : data.format(FORMAT_DATA);
    }

    @GetMapping("/editor/{id}/versions")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> versions(@PathVariable int id, @SessionAttribute("username") String username) {
        Drawing dibuix = editorService.obtenirDibuix(id);
        if (dibuix == null || !permissionService.canRead(dibuix, username) || permissionService.isTrashedFor(dibuix, username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        List<Map<String, Object>> llista = new ArrayList<>();
        for (DrawingVersion v : editorService.obtenirVersions(id, username)) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", v.getId());
            m.put("data", formatData(v.getDataVersio()));
            m.put("nom", v.getNom());
            m.put("amplada", v.getAmplada());
            m.put("alcada", v.getAlcada());
            m.put("formes", v.getFormes());
            llista.add(m);
        }
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("actual", formatData(dibuix.getDataModificacio()));
        resposta.put("versions", llista);
        return ResponseEntity.ok(resposta);
    }

    @PostMapping("/editor/{id}/versio/{versionId}/restaura")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> restaurarVersio(@PathVariable int id, @PathVariable int versionId, @SessionAttribute("username") String username) {
        if (!editorService.restaurarVersio(id, versionId, username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Drawing d = editorService.obtenirDibuix(id);
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("nom", d.getNom());
        resposta.put("amplada", d.getAmplada());
        resposta.put("alcada", d.getAlcada());
        resposta.put("formes", d.getFormes());
        resposta.put("actual", formatData(d.getDataModificacio()));
        return ResponseEntity.ok(resposta);
    }

    @PostMapping("/editor/{id}/versio/{versionId}/copia")
    @ResponseBody
    public ResponseEntity<Map<String, Object>> copiarVersio(@PathVariable int id, @PathVariable int versionId,
                                                            @SessionAttribute("username") String username) {
        int nouId = editorService.copiarVersio(id, versionId, username);
        if (nouId == 0) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("id", nouId);
        return ResponseEntity.ok(resposta);
    }
}
