export interface WeatherInfo {
  temperature: number; // in Celsius
  condition: string;
  icon: 'sunny' | 'cloudy' | 'partly-cloudy' | 'rainy' | 'thunderstorm' | 'snowy' | 'windy';
  humidity: number; // percentage
  windSpeed: number; // km/h
}

export interface Activity {
  description: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  weather: WeatherInfo;
  activities: Activity[];
  foodSuggestions: string;
}

export interface Flight {
  airline: string;
  airlineLogoUrl: string;
  price: number;
  duration: string;
  stops: number;
  departureTime: string;
  arrivalTime: string;
  originAirportCode: string;
  destinationAirportCode: string;
}

export interface Hotel {
  name: string;
  pricePerNight: number;
  rating: number;
  style: string;
  imageUrl: string;
}

export interface Budget {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  miscellaneous: number;
  total: number;
  currency: Currency;
}

export interface TravelPlan {
  destination: string;
  destinationImageUrl: string;
  tripSummary: string;
  itinerary: ItineraryDay[];
  flights: Flight[];
  hotels: Hotel[];
  budget: Budget;
}

export type Tab = 'itinerary' | 'flights' | 'hotels' | 'budget';

export type TravelStyle = 'Value' | 'Comfort' | 'Luxury';

export type Currency = 'USD' | 'EUR' | 'INR';
