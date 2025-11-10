
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { TravelPlan, TravelStyle, Currency } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generatePrompt = (origin: string, destination: string, days: number, travelStyle: TravelStyle, currency: Currency): string => {
    return `
You are an expert AI Travel Agent. A user wants to plan a trip.

**User's Request:**
* Destination: ${destination}
* Origin: ${origin}
* Duration: ${days} days
* Travel Style: ${travelStyle}
* Currency: ${currency}

**Your Task:**
Create a comprehensive travel plan based on the user's request. Your response MUST be a single, valid JSON object. Do not include any text, explanation, or markdown formatting like \`\`\`json before or after the JSON object.

**Location Validation and Error Handling:**
This is a critical step. Before generating any travel plan content, you MUST validate the origin and destination for correctness. The locations must be real, correctly spelled cities or well-known travel destinations.

1.  **Strict Validation:** Do NOT attempt to correct typos. If a location has a spelling error, is ambiguous, or is not a real place (e.g., "PAris", "New Yrok", "Par", "Neverland", "asdfghjk"), you MUST treat it as invalid.

2.  **Handle invalid locations:**
    - Check the origin first. If it's invalid, your response MUST be ONLY this JSON object:
      { "error": "The origin '${origin}' seems to be an invalid location. Please check the spelling and try again." }
    - If the origin is valid, check the destination. If the destination is invalid, your response MUST be ONLY this JSON object:
      { "error": "The destination '${destination}' seems to be an invalid location. Please check the spelling and try again." }

**IMPORTANT:** If you find an invalid location, DO NOT generate any part of a travel plan. Your entire response must be the single error JSON object as specified above.


**Successful Response JSON Structure:**
If the locations are valid, the JSON object must have the following structure:
{
  "destinationImageUrl": "https://images.unsplash.com/photo-...",
  "tripSummary": "A brief, exciting summary of the trip, around 2-3 sentences.",
  "itinerary": [
    {
      "day": 1,
      "title": "Arrival and Local Exploration",
      "weather": {
          "temperature": 18,
          "condition": "Partly Cloudy",
          "icon": "partly-cloudy",
          "humidity": 65,
          "windSpeed": 15
      },
      "activities": [
        {
          "description": "Activity 1 description."
        }
      ],
      "foodSuggestions": "Suggestions for meals for the day."
    }
  ],
  "flights": [
    {
      "airline": "Airline Name",
      "airlineLogoUrl": "https://logo.clearbit.com/fly.emirates.com",
      "price": 1200,
      "duration": "14h 30m",
      "stops": 1,
      "departureTime": "08:00",
      "arrivalTime": "22:30",
      "originAirportCode": "JFK",
      "destinationAirportCode": "CDG"
    }
  ],
  "hotels": [
    {
      "name": "Hotel Name",
      "pricePerNight": 150,
      "rating": 4.5,
      "style": "Boutique",
      "imageUrl": "https://images.unsplash.com/photo-..."
    }
  ],
  "budget": {
    "flights": 1200,
    "accommodation": 1050,
    "food": 700,
    "activities": 400,
    "miscellaneous": 200,
    "total": 3550,
    "currency": "${currency}"
  }
}

**Instructions for Successful Response:**
- **Provide a single, stunning, high-quality banner image URL for the destination (${destination}) from Unsplash. This field, 'destinationImageUrl', is mandatory and must be a direct link to a JPEG image.**
- Generate a detailed itinerary for all ${days} days.
- **For EACH day in the itinerary, you MUST provide a forecasted 'weather' object.** This object must include: \`temperature\` (number, in Celsius), \`condition\` (string, e.g., 'Sunny'), \`icon\` (string, one of: 'sunny', 'cloudy', 'partly-cloudy', 'rainy', 'thunderstorm', 'snowy', 'windy'), \`humidity\` (number, percentage), and \`windSpeed\` (number, in km/h).
- Provide 4-5 fictional but realistic flight options from ${origin} to ${destination}.
- **For EACH flight, you MUST provide a valid, public URL for the airline's logo in the 'airlineLogoUrl' field. The logo should be clear and high-quality.**
- **For EACH flight, you MUST provide the 3-letter IATA airport code for the primary origin airport (e.g., 'JFK' for New York) in \`originAirportCode\` and the primary destination airport (e.g., 'CDG' for Paris) in \`destinationAirportCode\`.**
- Provide 6-9 fictional but realistic hotel options in ${destination}. Ensure the list contains a diverse range of hotel styles and price points appropriate for the user's selected travel style.
- **For EACH hotel, you MUST provide a relevant, unique, and high-quality photo URL from Unsplash (images.unsplash.com). The 'imageUrl' field is mandatory. The photo should be a realistic shot of a modern hotel that matches the local architecture of ${destination}, suitable for a travel website. Avoid using the same image for multiple hotels.** The URL must be a direct link to a JPEG image.
- Create a reasonable budget breakdown. The total must be the sum of all other budget items.
- **Ensure all currency for prices and budget is in ${currency}.** The budget object must include the "currency": "${currency}" field.
`;
};

export const generateTravelPlan = async (origin: string, destination: string, days: number, travelStyle: TravelStyle, currency: Currency): Promise<TravelPlan> => {
    const prompt = generatePrompt(origin, destination, days, travelStyle, currency);
    let responseText: string;

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                temperature: 0.7,
            },
        });
        responseText = response.text;
    } catch (e) {
        console.error("Error calling Gemini API:", e);
        throw new Error("An error occurred while communicating with the AI. Please try again later.");
    }

    let jsonStr = responseText.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match && match[2]) {
        jsonStr = match[2].trim();
    }

    let parsedData: Partial<TravelPlan> & { error?: string };
    try {
        parsedData = JSON.parse(jsonStr);
    } catch (e) {
        console.error("Failed to parse JSON response from AI:", e, "\nResponse text:", jsonStr);
        throw new Error("The AI returned a response in an unexpected format. Please try again.");
    }

    if (parsedData.error) {
        throw new Error(parsedData.error);
    }
    
    if (!parsedData.budget || !parsedData.itinerary || !parsedData.itinerary[0]?.weather || !parsedData.flights || !parsedData.hotels || !parsedData.budget.currency || !parsedData.destinationImageUrl || !parsedData.flights[0]?.airlineLogoUrl || !parsedData.flights[0]?.originAirportCode || !parsedData.flights[0]?.destinationAirportCode) {
        console.error("AI response is missing required fields:", parsedData);
        throw new Error("The AI returned an incomplete travel plan. This can happen with very specific or unusual locations. Please try again or adjust your query.");
    }

    // Manually add the destination to the plan object as it's not part of the AI's response payload.
    (parsedData as TravelPlan).destination = destination;

    return parsedData as TravelPlan;
};
