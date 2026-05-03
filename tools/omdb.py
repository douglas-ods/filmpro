import os
import aiohttp

async def search_movie(title:str):
    api_key = os.getenv('OMDB_API_KEY')
    if not api_key:
        raise ValueError("OMDB_API_KEY não configurada.")
    async with aiohttp.ClientSession() as session:
        try:
            async with session.get(
                "https://www.omdbapi.com/",
                params={
                    "t": title,       # Título do filme a ser pesquisado
                    "apikey": api_key, 
                    "type": "movie",  # Especifica que queremos apenas filmes
                    "plot": "full",   # Retorna a sinopse completa do filme
                    "v" :   "1",      # Versão da API, pode ser útil para garantir compatibilidade futura
                },
                timeout=aiohttp.ClientTimeout(total=10)  # Define um tempo limite para a requisição
            ) as response:
                if response.status != 200:                
                    return f"Erro na requisição: {response.status}"
                data = await response.json()

                if data.get("Response") == "False":
                    return f"Filme não encontrado: {title}"
            
                return data 
        except Exception as e:
            return f"Erro ao buscar filme: {title}"

