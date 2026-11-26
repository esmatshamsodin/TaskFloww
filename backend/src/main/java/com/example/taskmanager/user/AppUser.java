package com.example.taskmanager.user;
import jakarta.persistence.*;
@Entity @Table(name="app_users")
public class AppUser {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
  @Column(nullable=false, unique=true) private String email;
  @Column(nullable=false) private String password;
  @Column(nullable=false) private String displayName;
  public AppUser() {}
  public AppUser(String email, String password, String displayName) { this.email=email; this.password=password; this.displayName=displayName; }
  public Long getId(){return id;} public String getEmail(){return email;} public String getPassword(){return password;} public String getDisplayName(){return displayName;}
  public void setEmail(String v){email=v;} public void setPassword(String v){password=v;} public void setDisplayName(String v){displayName=v;}
}
