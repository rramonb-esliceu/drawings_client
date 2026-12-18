package cat.esliceu.practica1.service;

import cat.esliceu.practica1.model.Access;
import cat.esliceu.practica1.model.Drawing;
import cat.esliceu.practica1.model.Permis;
import cat.esliceu.practica1.repo.ShareRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PermissionService {
    @Autowired
    ShareRepo shareRepo;

    public Access accessFor(Drawing drawing, String username) {
        if (drawing.getUsuari().getUsername().equals(username)) {
            return Access.OWNER;
        }
        Permis p = shareRepo.findPermis(drawing.getId(), username);
        if (p == Permis.WRITE) {
            return Access.WRITE;
        }
        if (drawing.isPublic() && drawing.getPublicPermis() == Permis.WRITE) {
            return Access.WRITE;
        }
        if (p == Permis.READ || drawing.isPublic()) {
            return Access.READ;
        }
        return Access.NONE;
    }

    public boolean canRead(Drawing drawing, String username)  {
        return accessFor(drawing, username) != Access.NONE;
    }
    public boolean canWrite(Drawing d, String u) {
        Access a = accessFor(d, u);
        return a == Access.WRITE || a == Access.OWNER;
    }
    public boolean isOwner(Drawing d, String u)  {
        return accessFor(d, u) == Access.OWNER;
    }

    public boolean isTrashedFor(Drawing d, String username) {
        return d.isInTrash() && isOwner(d, username);
    }
}
