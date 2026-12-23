# doc-extractor (Java / Spring Boot)

Small REST service that extracts text from PDF (Apache PDFBox) and DOCX (Apache POI).

## Endpoints
- `GET  /api/health` → `{"ok":true,...}`
- `POST /api/extract` (multipart, field `file`) → `{"text":"...","pages":12,"engine":"java-pdfbox"}`

## Run locally
```bash
mvn spring-boot:run          # http://localhost:8080
# or
mvn -DskipTests package && java -jar target/doc-extractor-1.0.0.jar
```

## Test with curl
```bash
curl -F "file=@sample.pdf" http://localhost:8080/api/extract
```
