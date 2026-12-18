package cat.esliceu.practica1.repo;

import cat.esliceu.practica1.model.Drawing;
import cat.esliceu.practica1.model.DrawingVersion;
import cat.esliceu.practica1.model.Permis;
import cat.esliceu.practica1.model.User;

import java.util.List;

public interface DrawingRepo {
    void save(Drawing dibuix);
    Drawing findById(int id);
    List<Drawing> findByUser(User usuari);
    void delete(int id);

    List<Drawing> findVisibleFor(String username);
    List<Drawing> findTrashOf(String username);
    void setTrash(int id, boolean inTrash);
    void setPublic(int id, boolean isPublic, Permis permis);
    void saveVersion(int drawingId);

    List<DrawingVersion> findVersions(int drawingId);
    DrawingVersion findVersion(int versionId);
}
