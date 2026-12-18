package cat.esliceu.practica1.repo;

import cat.esliceu.practica1.model.DrawingShare;
import cat.esliceu.practica1.model.Permis;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class ShareRepoImp implements ShareRepo {
    private final JdbcTemplate jdbc;
    public ShareRepoImp(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Override
    public Permis findPermis(int drawingId, String username) {
        List<Permis> r = jdbc.query(
                "SELECT permis FROM drawing_shares WHERE drawing_id = ? AND username = ?",
                (rs, n) -> Permis.valueOf(rs.getString("permis")), drawingId, username);
        if (r.isEmpty()) {
            return null;
        } else {
            return r.get(0);
        }
    }

    @Override
    public List<DrawingShare> findByDrawing(int drawingId) {
        return jdbc.query("SELECT drawing_id, username, permis FROM drawing_shares WHERE drawing_id = ?",
                (rs, n) -> {
                    DrawingShare s = new DrawingShare();
                    s.setDrawingId(rs.getInt("drawing_id"));
                    s.setUsername(rs.getString("username"));
                    s.setPermis(Permis.valueOf(rs.getString("permis")));
                    return s;
                }, drawingId);
    }

    @Override
    public void share(int drawingId, String username, Permis permis) {
        jdbc.update("INSERT INTO drawing_shares (drawing_id, username, permis) VALUES (?, ?, ?) " +
                "ON DUPLICATE KEY UPDATE permis = VALUES(permis)", drawingId, username, permis.name());
    }

    @Override
    public void unshare(int drawingId, String username) {
        jdbc.update("DELETE FROM drawing_shares WHERE drawing_id = ? AND username = ?", drawingId, username);
    }
}