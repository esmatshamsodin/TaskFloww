package com.example.taskmanager.security;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
@Service
public class JwtService {
  private final SecretKey key; private final long expirationMs;
  public JwtService(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expiration-ms:86400000}") long expirationMs) {
    this.key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)); this.expirationMs=expirationMs;
  }
  public String generate(String email) {
    long now=System.currentTimeMillis();
    return Jwts.builder().subject(email).issuedAt(new Date(now)).expiration(new Date(now+expirationMs)).signWith(key).compact();
  }
  public String extractEmail(String token) { return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject(); }
  public boolean isValid(String token) {
    try { Jwts.parser().verifyWith(key).build().parseSignedClaims(token); return true; } catch (Exception ex) { return false; }
  }
}
