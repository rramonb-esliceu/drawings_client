package cat.esliceu.practica1.repo;

import cat.esliceu.practica1.model.Drawing;
import cat.esliceu.practica1.model.DrawingVersion;
import cat.esliceu.practica1.model.Permis;
import cat.esliceu.practica1.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.SimpleJdbcInsert;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;

@Repository
public class DrawingRepoImp implements DrawingRepo{
    @Autowired
    JdbcTemplate jdbcTemplate;

    private static final String SELECT_BASE = "SELECT d.*, u.username, u.password, u.nom AS user_nom " + "FROM drawings d JOIN users u ON d.owner = u.username ";

    private String llistaAText(List<String> formes){
        if (formes == null || formes.isEmpty()) return "";
        return String.join("###", formes);
    }

    private List<String> textALlista(String text){
        List<String> llista = new ArrayList<>();
        if (text == null || text.isEmpty()) return llista;
        String[] split = text.split("###");
        for (int i = 0; i < split.length; i++) {
            llista.add(split[i]);
        }
        return llista;
    }

    private Drawing filaADrawing(ResultSet rs, int rowNum) throws SQLException {
        User propietari = new User(
                rs.getString("username"),
                rs.getString("password"),
                rs.getString("user_nom")
        );
        Drawing dibuix = new Drawing();
        dibuix.setId(rs.getInt("id"));
        dibuix.setNom(rs.getString("nom"));
        dibuix.setAmplada(rs.getInt("amplada"));
        dibuix.setAlcada(rs.getInt("alcada"));
        dibuix.setFormes(textALlista(rs.getString("formes")));
        dibuix.setDataCreacio(rs.getTimestamp("data_creacio").toLocalDateTime());
        dibuix.setDataModificacio(rs.getTimestamp("data_modificacio").toLocalDateTime());
        dibuix.setInTrash(rs.getBoolean("in_trash"));
        dibuix.setPublic(rs.getBoolean("is_public"));
        dibuix.setPublicPermis(Permis.valueOf(rs.getString("public_permis")));
        dibuix.setUsuari(propietari);
        return dibuix;
    }

    private DrawingVersion filaAVersio(ResultSet rs, int rowNum) throws SQLException {
        DrawingVersion v = new DrawingVersion();
        v.setId(rs.getInt("id"));
        v.setDrawingId(rs.getInt("drawing_id"));
        v.setNom(rs.getString("nom"));
        v.setAmplada(rs.getInt("amplada"));
        v.setAlcada(rs.getInt("alcada"));
        v.setFormes(textALlista(rs.getString("formes")));
        v.setDataVersio(rs.getTimestamp("data_versio").toLocalDateTime());
        return v;
    }

    @Override
    public void save(Drawing dibuix) {
        if (dibuix.getId() == 0){
            SimpleJdbcInsert insert = new SimpleJdbcInsert(jdbcTemplate).withTableName("drawings").usingGeneratedKeyColumns("id");
            Map<String, Object> dades = new HashMap<>();
            dades.put("owner", dibuix.getUsuari().getUsername());
            dades.put("nom", dibuix.getNom());
            dades.put("amplada", dibuix.getAmplada());
            dades.put("alcada", dibuix.getAlcada());
            dades.put("formes", llistaAText(dibuix.getFormes()));
            dades.put("data_creacio", dibuix.getDataCreacio());
            dades.put("data_modificacio", dibuix.getDataModificacio());
            dades.put("in_trash", false);
            dades.put("is_public", false);
            dades.put("public_permis", "READ");

            Number id = insert.executeAndReturnKey(dades);
            dibuix.setId(id.intValue());
        } else {
            jdbcTemplate.update(
                    "UPDATE drawings SET nom = ?, amplada = ?, alcada = ?, formes = ?, data_modificacio = ? WHERE id = ?",
                    dibuix.getNom(), dibuix.getAmplada(), dibuix.getAlcada(), llistaAText(dibuix.getFormes()), dibuix.getDataModificacio(), dibuix.getId()
            );
        }
    }

    @Override
    public Drawing findById(int id) {
        List<Drawing> res = jdbcTemplate.query(SELECT_BASE + "WHERE d.id = ?",
                this::filaADrawing, id);
        if (res.isEmpty()) return null;
        return res.get(0);
    }

    @Override
    public List<Drawing> findByUser(User usuari) {
        return jdbcTemplate.query(SELECT_BASE + "WHERE d.owner = ?",
                this::filaADrawing, usuari.getUsername());
    }

    @Override
    public void delete(int id) {
        jdbcTemplate.update("DELETE FROM drawings WHERE id = ?", id);
    }

    @Override
    public List<Drawing> findVisibleFor(String username) {
        return jdbcTemplate.query(SELECT_BASE +
                        "WHERE (d.owner = ? AND d.in_trash = 0) " +
                        "OR (d.owner <> ? AND (d.is_public = 1 OR EXISTS " +
                        "(SELECT 1 FROM drawing_shares s WHERE s.drawing_id = d.id AND s.username = ?))) " +
                        "ORDER BY d.data_modificacio DESC",
                this::filaADrawing, username, username, username);
    }

    @Override
    public List<Drawing> findTrashOf(String username) {
        return jdbcTemplate.query(SELECT_BASE +
                "WHERE d.owner = ? AND d.in_trash = 1", this::filaADrawing, username);
    }

    @Override
    public void setTrash(int id, boolean inTrash) {
        jdbcTemplate.update("UPDATE drawings SET in_trash = ? WHERE id = ?", inTrash, id);
    }

    @Override
    public void setPublic(int id, boolean isPublic, Permis permis) {
        jdbcTemplate.update("UPDATE drawings SET is_public = ?, public_permis = ? WHERE id = ?",
                isPublic, permis.name(), id);
    }

    @Override
    public List<DrawingVersion> findVersions(int drawingId) {
        return jdbcTemplate.query(
                "SELECT * FROM drawing_versions WHERE drawing_id = ? ORDER BY data_versio DESC, id DESC",
                this::filaAVersio, drawingId);
    }

    @Override
    public DrawingVersion findVersion(int versionId) {
        List<DrawingVersion> res = jdbcTemplate.query(
                "SELECT * FROM drawing_versions WHERE id = ?", this::filaAVersio, versionId);
        if (res.isEmpty()) return null;
        return res.get(0);
    }

    @Override
    public void saveVersion(int drawingId) {
        jdbcTemplate.update(
                "INSERT INTO drawing_versions (drawing_id, nom, amplada, alcada, formes, data_versio) " +
                        "SELECT id, nom, amplada, alcada, formes, data_modificacio FROM drawings WHERE id = ?",
                drawingId);
    }
}