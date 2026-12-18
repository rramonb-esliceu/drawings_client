package cat.esliceu.practica1.model;

import java.time.LocalDateTime;
import java.util.List;

public class Drawing {
    private int id;
    private String nom;
    private LocalDateTime dataCreacio;
    private LocalDateTime dataModificacio;
    private User usuari;
    private List<String> formes;
    private int amplada;
    private int alcada;
    private boolean inTrash;
    private boolean isPublic;
    private Permis publicPermis = Permis.READ;
    private Access access;

    public Drawing(){}

    public Drawing(int id, String nom, LocalDateTime dataCreacio, LocalDateTime dataModificacio, User usuari, List<String> formes, int amplada, int alcada){
        this.id = id;
        this.nom = nom;
        this.dataCreacio = dataCreacio;
        this.dataModificacio = dataModificacio;
        this.usuari = usuari;
        this.formes = formes;
        this.amplada = amplada;
        this.alcada = alcada;
    }

    public Access getAccess() {
        return access;
    }

    public void setAccess(Access access) {
        this.access = access;
    }

    public Permis getPublicPermis() {
        return publicPermis;
    }

    public void setPublicPermis(Permis publicPermis) {
        this.publicPermis = publicPermis;
    }

    public boolean isInTrash() {
        return inTrash;
    }

    public void setInTrash(boolean inTrash) {
        this.inTrash = inTrash;
    }

    public boolean isPublic() {
        return isPublic;
    }

    public void setPublic(boolean aPublic) {
        isPublic = aPublic;
    }

    public int getAmplada() {
        return amplada;
    }

    public void setAmplada(int amplada) {
        this.amplada = amplada;
    }

    public int getAlcada() {
        return alcada;
    }

    public void setAlcada(int alcada) {
        this.alcada = alcada;

    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public LocalDateTime getDataCreacio() {
        return dataCreacio;
    }

    public void setDataCreacio(LocalDateTime dataCreacio) {
        this.dataCreacio = dataCreacio;
    }

    public LocalDateTime getDataModificacio() {
        return dataModificacio;
    }

    public void setDataModificacio(LocalDateTime dataModificacio) {
        this.dataModificacio = dataModificacio;
    }

    public User getUsuari() {
        return usuari;
    }

    public void setUsuari(User usuari) {
        this.usuari = usuari;
    }

    public List<String> getFormes() {
        return formes;
    }

    public void setFormes(List<String> formes) {
        this.formes = formes;
    }
}
