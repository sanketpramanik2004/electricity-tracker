package com.example.electricity.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
public class ElectricityData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long deviceId;
    private Long thingSpeakEntryId;
    private String source;
    private String deviceName;
    private String roomName;
    private String applianceType;
    private double voltage;
    private double current;
    private double power;
    private double energy;
    private LocalDateTime timestamp;
}
