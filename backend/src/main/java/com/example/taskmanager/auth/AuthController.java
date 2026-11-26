package com.example.taskmanager.auth;
import com.example.taskmanager.security.JwtService;
import com.example.taskmanager.user.AppUser;
import com.example.taskmanager.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController @RequestMapping("/api/auth")
public class AuthController {
  private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
  public AuthController(UserRepository users,PasswordEncoder encoder,JwtService jwt){this.users=users;this.encoder=encoder;this.jwt=jwt;}
  public record RegisterRequest(@Email @NotBlank String email,@NotBlank @Size(min=8) String password,@NotBlank String displayName){}
  public record LoginRequest(@Email @NotBlank String email,@NotBlank String password){}
  public record AuthResponse(String token,String email,String displayName){}
  @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
  public AuthResponse register(@Valid @RequestBody RegisterRequest r){
    String email=r.email().trim().toLowerCase();
    if(users.existsByEmail(email)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Email already registered");
    AppUser u=users.save(new AppUser(email,encoder.encode(r.password()),r.displayName().trim()));
    return new AuthResponse(jwt.generate(u.getEmail()),u.getEmail(),u.getDisplayName());
  }
  @PostMapping("/login")
  public AuthResponse login(@Valid @RequestBody LoginRequest r){
    AppUser u=users.findByEmail(r.email().trim().toLowerCase()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));
    if(!encoder.matches(r.password(),u.getPassword())) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Invalid email or password");
    return new AuthResponse(jwt.generate(u.getEmail()),u.getEmail(),u.getDisplayName());
  }
}
