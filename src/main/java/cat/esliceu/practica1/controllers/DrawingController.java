package cat.esliceu.practica1.controllers;

import cat.esliceu.practica1.model.Permis;
import cat.esliceu.practica1.service.DrawingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
public class DrawingController {

    @Autowired
    DrawingService drawingService;

    @GetMapping("/llista")
    public String showDashboard(@RequestParam (required = false, defaultValue = "false")boolean soloMeus, @SessionAttribute("username") String username, Model model){
        model.addAttribute("usuariActual", username);
        model.addAttribute("llistaDibuixos",drawingService.mostrarDibuixos(username, soloMeus));
        return "llista";
    };

    @PostMapping("/llista/delete/{id}")
    public String esborrarDrawing(@PathVariable int id, @SessionAttribute("username") String username){
        drawingService.borrarDibuix(id,username);
        return "redirect:/llista";
    }

    @GetMapping("/paperera")
    public String paperera(@SessionAttribute("username") String username, Model model) {
        model.addAttribute("usuariActual", username);
        model.addAttribute("llistaDibuixos", drawingService.mostrarPaperera(username));
        return "paperera";
    }

    @PostMapping("/paperera/restaura/{id}")
    public String restaurar(@PathVariable int id, @SessionAttribute("username") String username) {
        drawingService.restaurarDibuix(id, username);
        return "redirect:/paperera";
    }

    @PostMapping("/paperera/elimina/{id}")
    public String eliminarDefinitivament(@PathVariable int id, @SessionAttribute("username") String username) {
        drawingService.eliminarDefinitivament(id, username);
        return "redirect:/paperera";
    }

    @PostMapping("/llista/share/{id}")
    public String compartir(@PathVariable int id, @RequestParam String username, @RequestParam Permis permis, @SessionAttribute("username") String owner) {
        drawingService.compartir(id, owner, username, permis);
        return "redirect:/llista";
    }

    @PostMapping("/llista/public/{id}")
    public String canviarPublic(@PathVariable int id, @RequestParam boolean isPublic, @SessionAttribute("username") String owner) {
        drawingService.canviarPublic(id, owner, isPublic);
        return "redirect:/llista";
    }

    @PostMapping("/llista/copia/{id}")
    public String copiar(@PathVariable int id, @SessionAttribute("username") String username) {
        drawingService.copiarDibuix(id, username);
        return "redirect:/llista";
    }

    @PostMapping("/llista/desvincula/{id}")
    public String desvincular(@PathVariable int id, @SessionAttribute("username") String username) {
        drawingService.desvincular(id, username);
        return "redirect:/llista";
    }
}
