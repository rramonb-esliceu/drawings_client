package cat.esliceu.practica1.repo;

import cat.esliceu.practica1.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

@Repository
public class UserRepoImp implements UserRepo {
    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Override
    public User findByUsername(String username) {
        List<User> user = jdbcTemplate.query(
                "SELECT username, password, nom FROM users WHERE username = ?",
                (rs, rowNum) -> new User(
                        rs.getString("username"),
                        rs.getString("password"),
                        rs.getString("nom")
                ),
                username
        );
        if (user.isEmpty()) return null;
        return user.get(0);
    }

    @Override
    public void nouUsuari(User user) {
        jdbcTemplate.update("INSERT INTO users (username, password, nom) VALUES (?, ?, ?)",
        user.getUsername(), user.getPassword(), user.getNom());
    }
}
