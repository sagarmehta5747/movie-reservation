package com.moviereservation.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.Set;

@Data
public class MovieDTO {
    private Long id;
    private String title;
    private String description;
    private String posterUrl;
    private Integer durationMins;
    private Set<String> genres;
    private LocalDateTime createdAt;
}
