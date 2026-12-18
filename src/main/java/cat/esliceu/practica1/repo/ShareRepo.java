package cat.esliceu.practica1.repo;

import cat.esliceu.practica1.model.DrawingShare;
import cat.esliceu.practica1.model.Permis;

import java.util.List;

public interface ShareRepo {
    Permis findPermis(int drawingId, String username);
    List<DrawingShare> findByDrawing(int drawingId);
    void share(int drawingId, String username, Permis permis);
    void unshare(int drawingId, String username);
}