package cat.esliceu.practica1.model;

import java.time.LocalDateTime;
import java.util.List;

public class DrawingVersion {
    private int id;
    private int drawingId;
    private String nom;
    private int amplada;
    private int alcada;
    private List<String> formes;
    private LocalDateTime dataVersio;

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getDrawingId() {
        return drawingId;
    }

    public void setDrawingId(int drawingId) {
        this.drawingId = drawingId;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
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

    public List<String> getFormes() {
        return formes;
    }

    public void setFormes(List<String> formes) {
        this.formes = formes;
    }

    public LocalDateTime getDataVersio() {
        return dataVersio;
    }

    public void setDataVersio(LocalDateTime dataVersio) {
        this.dataVersio = dataVersio;
    }
}
