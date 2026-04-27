package com.temperatureconverter.controller;

import com.temperatureconverter.dto.ConversionResponse;
import com.temperatureconverter.dto.TemperatureUnit;
import com.temperatureconverter.dto.WeatherSnapshotRequest;
import com.temperatureconverter.entity.WeatherSnapshot;
import com.temperatureconverter.service.TemperatureConversionService;
import com.temperatureconverter.service.WeatherSnapshotService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1")
public class TemperatureController {
    private final TemperatureConversionService conversionService;
    private final WeatherSnapshotService weatherSnapshotService;

    public TemperatureController(
        TemperatureConversionService conversionService,
        WeatherSnapshotService weatherSnapshotService
    ) {
        this.conversionService = conversionService;
        this.weatherSnapshotService = weatherSnapshotService;
    }

    @GetMapping("/temperature-conversions")
    public ResponseEntity<Map<String, Object>> getTemperatureConversion(
        @RequestParam BigDecimal value,
        @RequestParam String from,
        @RequestParam String to
    ) {
        try {
            ConversionResponse result = conversionService.convert(value, TemperatureUnit.from(from), TemperatureUnit.from(to));

            return ResponseEntity.ok(Map.of(
                "status", HttpStatus.OK.value(),
                "message", "Temperature converted successfully.",
                "data", result
            ));
        } catch (Exception exception) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "status", HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "message", exception.getMessage() == null ? "exception" : exception.getMessage()
            ));
        }
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", HttpStatus.OK.value());
    }

    @PostMapping("/weather-snapshots")
    public ResponseEntity<Map<String, Object>> createWeatherSnapshot(
            @Valid @RequestBody WeatherSnapshotRequest request
    ) {
        try {
            WeatherSnapshot snapshot = weatherSnapshotService.saveSnapshot(request);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "timestamp", Instant.now().toString(),
                "status", HttpStatus.CREATED.value(),
                "message", "Weather snapshot created successfully.",
                "data", Map.of(
                    "id", snapshot.getId(),
                    "city", snapshot.getCity(),
                    "userId", snapshot.getUserId(),
                    "userip", snapshot.getUserip(),
                    "lat", snapshot.getLat(),
                    "lon", snapshot.getLon(),
                    "time", snapshot.getTime()
                )
            ));
        } catch (Exception exception) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "timestamp", Instant.now().toString(),
                "status", HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "message", exception.getMessage() == null ? "exception" : exception.getMessage()
            ));
        }
    }

    @GetMapping("/weather-snapshots")
    public ResponseEntity<Map<String, Object>> getWeatherSnapshots(
        @RequestParam("userip") String userIp,
        @RequestParam(name = "limit", defaultValue = "10") int limit
    ) {
        try {
            List<WeatherSnapshot> snapshots = weatherSnapshotService.findLatestSnapshotsByUserIp(userIp, limit);

            return ResponseEntity.ok(Map.of(
                "timestamp", Instant.now().toString(),
                "status", HttpStatus.OK.value(),
                "message", "Weather snapshots fetched successfully.",
                "count", snapshots.size(),
                "data", snapshots
            ));
        } catch (Exception exception) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "timestamp", Instant.now().toString(),
                "status", HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "message", exception.getMessage() == null ? "exception" : exception.getMessage()
            ));
        }
    }
}
