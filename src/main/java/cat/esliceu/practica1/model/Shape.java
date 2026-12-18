package cat.esliceu.practica1.model;

public class Shape {
    private int id;
    private String nom;
    private String tipo;
    private int x;
    private int y;
    private String color;
    private int size;

    public Shape(int id, String nom, String tipo, int x, int y, String color, int size){
        this.id = id;
        this.nom = nom;
        this.tipo = tipo;
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = size;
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

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public int getX() {
        return x;
    }

    public void setX(int x) {
        this.x = x;
    }

    public int getY() {
        return y;
    }

    public void setY(int y) {
        this.y = y;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public int getSize() {
        return size;
    }

    public void setSize(int size) {
        this.size = size;
    }
}
