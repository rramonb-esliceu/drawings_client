package cat.esliceu.practica1.model;

public class User {
    private String nom;
    private String username;
    private String password;
    public User(String username, String password, String nom){
        this.nom = nom;
        this.username = username;
        this.password = password;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }
}
