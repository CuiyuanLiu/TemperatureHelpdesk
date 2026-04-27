package com.temperatureconverter.dto;

public record WeatherSnapshotRequest(
        String userId,
        String userip,
        String city,
        String lat,
        String lon,
        String time,
        String tempC,
        String tempF,
        String currentTemp,
        String apparentTemp,
        String humidity,
        String wind
) {
}
