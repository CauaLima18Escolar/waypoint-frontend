/** Campos comuns presentes em toda resposta de /v1/forecast. */
export interface OpenMeteoResponseBase {
    latitude: number;
    longitude: number;
    generationtime_ms: number;
    utc_offset_seconds: number;
    timezone: string;
    timezone_abbreviation: string;
    elevation: number;
}

export interface CurrentWeather {
    time: string;
    interval: number;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    cloud_cover: number;
    is_day: number;
}

export interface CurrentWeatherUnits {
    time: string;
    interval: string;
    temperature_2m: string;
    apparent_temperature: string;
    relative_humidity_2m: string;
    precipitation: string;
    weather_code: string;
    wind_speed_10m: string;
    cloud_cover: string;
    is_day: string;
}

export interface HourlyWeather {
    time: string[];
    temperature_2m: number[];
}

export interface HourlyWeatherUnits {
    time: string;
    temperature_2m: string;
}

export interface DailyWeather {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    cloud_cover_mean: number[];
}

export interface DailyWeatherUnits {
    time: string;
    weather_code: string;
    temperature_2m_max: string;
    temperature_2m_min: string;
    precipitation_probability_max: string;
    wind_speed_10m_max: string;
    cloud_cover_mean: string;
}

export interface ForecastResponse extends OpenMeteoResponseBase {
    current?: CurrentWeather;
    current_units?: CurrentWeatherUnits;
    hourly?: HourlyWeather;
    hourly_units?: HourlyWeatherUnits;
    daily?: DailyWeather;
    daily_units?: DailyWeatherUnits;
}