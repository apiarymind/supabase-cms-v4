# ApiaryMind Backend (Strapi + Supabase)

Ten backend obsługuje portal WWW (Next.js) i aplikację Android ApiaryMind.
Korzysta z Strapi v4 oraz bazy PostgreSQL hostowanej w Supabase.

## Wymagania

- Node.js >= 18 <= 20 (zalecane)
- PostgreSQL (Supabase)

## Instalacja i Uruchomienie

1.  Zainstaluj zależności:
    ```bash
    npm install
    ```

2.  Skonfiguruj zmienne środowiskowe w pliku `.env`:

    ```env
    HOST=0.0.0.0
    PORT=1337
    APP_KEYS=...
    API_TOKEN_SALT=...
    ADMIN_JWT_SECRET=...
    TRANSFER_TOKEN_SALT=...
    JWT_SECRET=...

    # Database (Supabase)
    DATABASE_CLIENT=postgres
    DATABASE_HOST=db.xxx.supabase.co
    DATABASE_PORT=5432
    DATABASE_NAME=postgres
    DATABASE_USERNAME=postgres
    DATABASE_PASSWORD=twoje_haslo
    DATABASE_SSL_REJECT_UNAUTHORIZED=false

    # Bootstrap Admin Seed
    SEED_ADMIN_EMAIL=admin@apiarymind.com
    SEED_ADMIN_PASSWORD=SuperSecretPassword123!
    ```

3.  Uruchom w trybie deweloperskim:
    ```bash
    npm run develop
    ```

## Automatyczna Konfiguracja (Bootstrap)

System automatycznie konfiguruje się przy każdym uruchomieniu (`npm run develop` / `start`) dzięki skryptowi w `src/index.js`.

**Funkcje Bootstrapa:**
1.  **Konto Admina:** Sprawdza i tworzy konto administratora panelu Strapi (jeśli podano `SEED_ADMIN_*`).
2.  **Role:** Tworzy wymagane role użytkowników (BEEKEEPER, ASSOCIATION_ADMIN, SUPER_ADMIN, USER).
3.  **Global Settings:** Inicjuje ustawienia globalne.
4.  **Permissions:** Automatycznie nadaje uprawnienia:
    - `POST /api/beta-candidates` -> Public
    - `GET/PUT /api/beta-candidates` -> SUPER_ADMIN (Users Permissions)
    - `Apiaries` & `Warehouse` -> Zalogowani użytkownicy (User, Beekeeper, etc.)

Nie jest wymagane ręczne wywoływanie żadnych endpointów instalacyjnych. Po prostu uruchom serwer.

## API Endpoints (Kluczowe)

### Beta Candidates (`/api/beta-candidates`)
- `POST /beta-candidates`: Publiczny. Zgłoszenie do beta testów.
  - Body: `{ data: { fullName, email, ... } }`
- `GET /beta-candidates`: Wymaga roli SUPER_ADMIN.
- `PUT /beta-candidates/:id`: Wymaga roli SUPER_ADMIN.

### Apiaries & Warehouse (`/api/apiaries`, `/api/warehouse-items`, `/api/warehouse-stocks`)
- Dostępne dla zalogowanych użytkowników.
- Wymagają nagłówka `Authorization: Bearer <token>`.

## Struktura Danych
- **BetaCandidate**: Kandydaci do testów. Walidacja unikalności e-maila dla statusu NEW.
- **Apiary**: Pasieki użytkownika.
- **WarehouseItem**: Definicje przedmiotów.
- **WarehouseStock**: Stany magazynowe.
