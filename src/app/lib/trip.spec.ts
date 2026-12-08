import { describe, expect, it } from 'vitest';
import { assessTrip, bestTravelDay } from './trip';
import { ForecastDay } from '../models/domain';

const fairDay: ForecastDay = {
  date: '2026-06-01',
  weatherCode: 1,
  high: 26,
  low: 18,
  rainProbability: 10,
  windSpeed: 12,
  cloudCover: 15,
};

describe('trip suitability', () => {
  it('marks a high rain probability as not recommended even with an otherwise good score', () => {
    const result = assessTrip({ ...fairDay, rainProbability: 70 }, 'city-tour');
    expect(result.suitability).toBe('avoid');
  });

  it('treats thunderstorms and strong wind as not recommended', () => {
    expect(assessTrip({ ...fairDay, weatherCode: 95 }, 'hiking').suitability).toBe('avoid');
    expect(assessTrip({ ...fairDay, windSpeed: 60 }, 'hiking').suitability).toBe('avoid');
  });

  it('chooses the highest scoring forecast day for the selected trip type', () => {
    const rainyDay = { ...fairDay, date: '2026-06-02', rainProbability: 85 };
    expect(bestTravelDay([rainyDay, fairDay], 'city-tour')?.date).toBe(fairDay.date);
    expect(bestTravelDay([], 'city-tour')).toBeNull();
  });

  it('changes the score based on trip-specific weather preferences', () => {
    const hotSunnyDay = { ...fairDay, high: 32, low: 28, cloudCover: 10 };
    expect(assessTrip(hotSunnyDay, 'beach').score).toBeGreaterThan(
      assessTrip(hotSunnyDay, 'hiking').score,
    );
  });
});
