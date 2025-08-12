import aiohttp
import os


async def get_weather(city: str):
    """Retrieve weather information for a specified city.

    This function fetches the current weather data for the given city name.
    The data is returned as a dictionary containing various weather attributes,
    such as temperature, humidity, and weather condition.

    Args:
        city: The name of the city for which to retrieve the weather.
    """
    url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={os.environ['WEATHER_API_KEY']}&units=metric"
    async with aiohttp.ClientSession() as session:
        async with session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                return data
