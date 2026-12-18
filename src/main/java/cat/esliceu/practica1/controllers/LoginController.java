package cat.esliceu.practica1.controllers;

import cat.esliceu.practica1.service.LoginService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class LoginController {
    @Autowired
    LoginService loginService;

    @GetMapping("/login")
    public String login() {return "login";};

    @PostMapping("/login")
    public String loginPost(@RequestParam String username, @RequestParam String password,
                            Model model, HttpSession session){
        if (password.length() < 5){
            model.addAttribute("message", "La contrasenya ha de tenir al manco 5 caracters");
            return "login";
        }
        if (loginService.checkLogin(username, password)) {
            session.setAttribute("username", username);
            return "redirect:/editor/nou";
        }
        model.addAttribute("message", "Usuari o Password incorrectes");
        return "login";
    }

    @GetMapping("/register")
    public String register() {return "register";};

    @PostMapping("/register")
    public String registerPost(@RequestParam String nom, @RequestParam String username, @RequestParam String password,
                               @RequestParam String password2, Model model, HttpSession session){
        if (password.length() < 5){
            model.addAttribute("message", "La contrasenya ha de tenir al manco 5 caracters");
            return "register";
        }
        boolean checkUsuariExistent = loginService.checkUsuariExistent(username);
        if (!checkUsuariExistent){
            model.addAttribute("message", "El usuari ja exiteix");
            return "register";
        }
        if (nom.trim().isEmpty()){
            model.addAttribute("message", "El nom està buit");
            return "register";
        }
        boolean checkRegister = loginService.checkRegister(nom, username, password, password2);
        if (!checkRegister){
            model.addAttribute("message", "Les contrasenyes no són iguals");
            return "register";
        }
        return "redirect:/login";
    }

    @GetMapping("/logout")
    public String logOut(HttpSession session){
        session.invalidate();
        return "redirect:/";
    }
}