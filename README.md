# Secure Authentication Backend

Təhlükəsiz authentication sisteminin necə qurulduğunu və yaygın təhlükəsizlik zəifliklərinin necə qarşısının alındığını öyrənmək üçün hazırlanmış Express.js backend API layihəsi.

## Layihə Haqqında

Bu layihə, real dünya authentication sistemlərində rast gəlinən təhlükəsizlik zəifliklərini başa düşmək və onların qarşısını almaq üçün yaradılmış təlim məqsədli backend tətbiqidir. Layihə, OWASP Top 10 və müasir təhlükəsizlik təcrübələrinə uyğun olaraq hazırlanmışdır.

### Əsas Məqsədlər

- Təhlükəsiz parol hash-ləmə mexanizmlərini öyrənmək
- Rate limiting və brute force hücumlarının qarşısını almaq
- Input validation və injection hücumlarından qorunmaq
- Timing attack-ların qarşısını almaq
- Secure HTTP headers istifadə etmək
- Düzgün error handling tətbiq etmək

## 🛡️ Təhlükəsizlik Xüsusiyyətləri

### 1. **Bcrypt ilə Parol Hash-ləmə**
```javascript
const salt = await bcrypt.genSalt(12);
const hashedPassword = await bcrypt.hash(password, salt);
```
- 12 round salt factor istifadə edilir
- Rainbow table hücumlarına qarşı müdafiə
- Parollar heç vaxt açıq şəkildə saxlanılmır

### 2. **Rate Limiting**
- **Ümumi API limiti**: 15 dəqiqədə 100 sorğu
- **Login limiti**: 15 dəqiqədə 5 cəhd
- Brute force və credential stuffing hücumlarının qarşısını alır

### 3. **Input Validation**
- Username: 3-30 simvol, yalnız hərflər, rəqəmlər və alt xətt
- Parol: minimum 8 simvol, böyük/kiçik hərf, rəqəm və xüsusi simvol
- SQL injection və XSS hücumlarından qorunma

### 4. **Helmet.js ilə HTTP Security Headers**
```javascript
app.use(helmet());
```
- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Və digər təhlükəsizlik başlıqları

### 5. **Timing Attack Müdafiəsi**
```javascript
if (!user) {
  await bcrypt.hash(password, 12);
  return res.status(401).json({ message: "Invalid username or password" });
}
```
İstifadəçi tapılmasa belə, parol hash-lənir ki, cavab vaxtı eyni olsun və təcavüzkar istifadəçinin mövcudluğunu təyin edə bilməsin.

### 6. **Request Body Size Limiti**
```javascript
app.use(express.json({ limit: '10kb' }));
```
DoS (Denial of Service) hücumlarının qarşısını almaq üçün.

## Quraşdırma və İstifadə

### Tələblər
- Node.js (v14 və ya daha yüksək)
- npm və ya yarn

### Quraşdırma

```bash
# Reponu klonlayın
git clone https://github.com/your-username/secure-auth-backend.git
cd secure-auth-backend

# Dependencies quraşdırın
npm install

# Serveri başladın
npm start
```

Server `http://localhost:5000` ünvanında işə başlayacaq.

## API Endpoints

### 1. İstifadəçi Qeydiyyatı
```http
POST /user
Content-Type: application/json

{
  "name": "username123",
  "password": "SecurePass123!"
}
```

**Uğurlu cavab (201):**
```json
{
  "success": true,
  "message": "User successfully created!",
  "user": {
    "name": "username123"
  }
}
```

### 2. İstifadəçi Girişi
```http
POST /users/login
Content-Type: application/json

{
  "name": "username123",
  "password": "SecurePass123!"
}
```

**Uğurlu cavab (200):**
```json
{
  "success": true,
  "message": "Successfully logged in",
  "user": {
    "name": "username123"
  }
}
```

### 3. İstifadəçi Siyahısı
```http
GET /users
```

**Cavab (200):**
```json
[
  { "name": "user1" },
  { "name": "user2" }
]
```

## Qarşısı Alınan Zəifliklər

### 1. **Plain Text Password Storage** → Bcrypt Hash
Parollar heç vaxt açıq şəkildə saxlanılmır, əvəzinə bcrypt ilə hash-lənir.

### 2. **SQL Injection** → Input Validation
Express-validator ilə bütün input-lar təmizlənir və yoxlanılır.

### 3. **Brute Force Attacks** → Rate Limiting
Login endpoint-ində xüsusi rate limiter tətbiq edilib.

### 4. **Timing Attacks** → Constant-Time Comparison
İstifadəçi tapılmasa belə, eyni müddətdə cavab verilir.

### 5. **Username Enumeration** → Generic Error Messages
Login və qeydiyyat üçün generic error mesajları istifadə edilir.

### 6. **Weak Passwords** → Strong Password Policy
Parol güclü regex ilə yoxlanılır (min. 8 simvol, qarışıq).

### 7. **Information Disclosure** → Safe Error Handling
Xəta mesajlarında həssas məlumat açıqlanmır.

### 8. **DoS Attacks** → Request Limits
Request body size və rate limiting ilə qarşısı alınır.

## Öyrənilən Konseptlər

1. **Cryptographic Hashing**: Bcrypt və salt-ın əhəmiyyəti
2. **Rate Limiting**: API-lərin qorunması üçün throttling
3. **Input Sanitization**: XSS və injection hücumlarının qarşısı
4. **Secure Headers**: Helmet ilə HTTP security headers
5. **Error Handling**: Təhlükəsiz və informativ xəta idarəetməsi
6. **Timing Attacks**: Side-channel hücumların qarşısının alınması
7. **Password Policies**: Güclü parol tələbləri
8. **Username Case Sensitivity**: Case-insensitive username handling

## Əlavə Təhlükəsizlik Tövsiyələri

Bu layihə təlim məqsədlidir. Production mühitində istifadə üçün əlavə tədbirlər:

- **JWT/Session Management**: Token-based authentication əlavə edin
- **Database Integration**: In-memory array əvəzinə database istifadə edin
- **HTTPS**: SSL/TLS sertifikatları tətbiq edin
- **Environment Variables**: Sensitive data üçün .env faylı
- **CORS Configuration**: Cross-origin requests üçün düzgün CORS
- **2FA**: Two-Factor Authentication əlavə edin
- **Account Lockout**: Çoxlu uğursuz cəhddən sonra hesabı bloklayın
- **Audit Logging**: Login attempt-ləri log edin
- **Password Reset**: Təhlükəsiz password reset flow
- **CAPTCHA**: Bot hücumlarının qarşısını almaq üçün

## İstifadə Olunan Texnologiyalar

- **Express.js**: Web framework
- **bcrypt**: Parol hash-ləmə
- **helmet**: Security headers
- **express-rate-limit**: Rate limiting
- **express-validator**: Input validation

## Dependencies

```json
{
  "express": "^4.18.0",
  "bcrypt": "^5.1.0",
  "helmet": "^7.0.0",
  "express-rate-limit": "^6.10.0",
  "express-validator": "^7.0.0"
}
```

## Test Etmək

Postman və ya curl ilə test edə bilərsiniz:

```bash
# Qeydiyyat
curl -X POST http://localhost:5000/user \
  -H "Content-Type: application/json" \
  -d '{"name":"testuser","password":"Test1234!"}'

# Giriş
curl -X POST http://localhost:5000/users/login \
  -H "Content-Type: application/json" \
  -d '{"name":"testuser","password":"Test1234!"}'

# İstifadəçilər
curl http://localhost:5000/users
```

## Töhfə

Bu təlim layihəsidir və töhfələrə açıqdır. Pull request göndərməkdən çəkinməyin!

## Lisenziya

This project is for educational purposes and is open source.

## Faydalı Linklər

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Bcrypt Documentation](https://www.npmjs.com/package/bcrypt)
- [Helmet.js](https://helmetjs.github.io/)

---

⭐ Layihə faydalı olsa, star verməyi unutmayın!
