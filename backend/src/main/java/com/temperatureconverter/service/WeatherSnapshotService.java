package com.temperatureconverter.service;

import com.temperatureconverter.dto.WeatherSnapshotRequest;
import com.temperatureconverter.entity.WeatherSnapshot;
import com.temperatureconverter.repository.WeatherSnapshotRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
public class WeatherSnapshotService {

    private final WeatherSnapshotRepository weatherSnapshotRepository;

    public WeatherSnapshotService(WeatherSnapshotRepository weatherSnapshotRepository) {
        this.weatherSnapshotRepository = weatherSnapshotRepository;
    }

    public WeatherSnapshot saveSnapshot(WeatherSnapshotRequest request) {
        WeatherSnapshot snapshot = new WeatherSnapshot();
        snapshot.setCity(request.city() == null || request.city().isBlank() ? "unknown" : request.city());
        snapshot.setUserId(request.userId() == null || request.userId().isBlank() ? "unknown" : request.userId());
        snapshot.setUserip(request.userip() == null || request.userip().isBlank() ? "unknown" : request.userip());
        snapshot.setLat(request.lat());
        snapshot.setLon(request.lon());
        snapshot.setTime(request.time());
        snapshot.setTempC(request.tempC());
        snapshot.setTempF(request.tempF());
        snapshot.setCurrentTemp(request.currentTemp());
        snapshot.setApparentTemp(request.apparentTemp());
        snapshot.setHumidity(request.humidity());
        snapshot.setWind(request.wind());
        snapshot.setCreatedAt(Instant.now());
        return weatherSnapshotRepository.save(snapshot);
    }

    public List<WeatherSnapshot> findLatestSnapshotsByUserIp(String userIp, int limit) {
        int pageSize = limit <= 0 ? 10 : limit;
        return weatherSnapshotRepository.findByUseripOrderByCreatedAtDesc(userIp, PageRequest.of(0, pageSize));
    }
}
