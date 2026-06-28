package com.moviereservation.controller;

import com.moviereservation.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Endpoints for user management")
@SecurityRequirement(name = "Bearer Authentication")
public class UserController {

    private final AuthService authService;

    @PutMapping("/{id}/promote")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Promote a user to ADMIN role (Admin only)")
    public ResponseEntity<Void> promoteToAdmin(@PathVariable Long id) {
        authService.promoteToAdmin(id);
        return ResponseEntity.ok().build();
    }
}
