import { describe, expect, it } from 'vitest';
import { assessTrip, bestTravelDay, classifyScore } from './trip';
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

  it('classifies scores as cuidado, moderado, or excelente', () => {
    expect(classifyScore(49)).toBe('avoid');
    expect(classifyScore(50)).toBe('caution');
    expect(classifyScore(80)).toBe('caution');
    expect(classifyScore(81)).toBe('good');

    const excellent = assessTrip(fairDay, 'city-tour');
    expect(excellent.score).toBeGreaterThan(80);
    expect(excellent.suitability).toBe('good');

    const moderate = assessTrip({ ...fairDay, rainProbability: 68 }, 'city-tour');
    expect(moderate.score).toBeGreaterThan(50);
    expect(moderate.score).toBeLessThanOrEqual(80);
    expect(moderate.suitability).toBe('caution');

    const careful = assessTrip(
      { ...fairDay, high: 5, low: -1, rainProbability: 65, windSpeed: 40, cloudCover: 90 },
      'hiking',
    );
    expect(careful.score).toBeLessThan(50);
    expect(careful.suitability).toBe('avoid');
  });

  it('picks a safer day over a higher score made unsuitable by severe weather', () => {
    const stormy = { ...fairDay, date: '2026-06-03', weatherCode: 95 };
    const moderate = { ...fairDay, date: '2026-06-02', rainProbability: 68 };
    expect(assessTrip(stormy, 'city-tour').score).toBeGreaterThan(assessTrip(moderate, 'city-tour').score);
    expect(bestTravelDay([stormy, moderate], 'city-tour')?.date).toBe(moderate.date);
  });
});
