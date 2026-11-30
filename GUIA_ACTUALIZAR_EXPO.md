# Actualizar Expo manualmente en MaoMec

Esta guía usa la migración SDK 57 → 58 como ejemplo. Para la siguiente actualización, sustituye 58 por el SDK estable de destino y consulta sus notas: las versiones de React, React Native y Node cambian con cada SDK. Actualiza un SDK a la vez.

## 1. Guarda el estado y comprueba Node

Detén Metro y las compilaciones. Revisa `git status` y guarda tus cambios en un commit o una copia de seguridad, incluidos los archivos nuevos. No subas credenciales ni archivos de firma. Las carpetas nativas de este proyecto están ignoradas por Git: necesitan una copia aparte si contienen cambios manuales.

En PowerShell:

```powershell
Set-Location C:\maomec
node --version
npm --version
```

SDK 58 requiere Node 22.13+ en la rama 22, 24.3+ en la rama 24, o 26+. No uses Node 14, 18 ni ramas impares. En este equipo está instalado Node 22.22.2 con nvm-windows. Para activarlo:

```powershell
nvm use 22.22.2
node --version
```

Si nvm necesita permisos de administrador, abre una terminal con esos permisos. Como alternativa, cambia el PATH solo de la terminal actual:

```powershell
$env:Path = 'C:\Users\TecnoMao\AppData\Local\nvm\v22.22.2;' + $env:Path
node --version
```

`.nvmrc` documenta la versión recomendada; nvm-windows puede requerir el número explícito. No basta con actualizar Node en otra terminal.

## 2. Lee los cambios del SDK de destino

- [Procedimiento oficial](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/)
- [Notas SDK 58](https://expo.dev/changelog/sdk-58)
- [Documentación SDK 58](https://docs.expo.dev/versions/v58.0.0/)

En 58 presta atención al API estricto de TypeScript de React Native, las APIs eliminadas, la regeneración nativa y la navegación de Expo Router. Expo CLI administra NODE_ENV: conserva APP_ENV y APP_VARIANT para las variantes de MaoMec.

## 3. Actualiza Expo y alinea dependencias

Ejecuta cada comando y corrige cualquier error antes del siguiente:

```powershell
npm install expo@^58.0.0
npx expo install --fix
npx expo install --check
npx expo-doctor@latest
```

`expo install --fix` selecciona las versiones compatibles con el SDK instalado. No pongas `latest` a todas las dependencias ni uses `--force` o `--legacy-peer-deps` para ocultar incompatibilidades. Las bibliotecas externas, como anuncios y herramientas de pruebas, también necesitan revisión.

Conserva `package.json` y `package-lock.json` juntos. En otra computadora usa `npm ci` para instalar exactamente el lockfile validado.

Si aparece EINTEGRITY, no desactives la comprobación de integridad. Guarda una copia del lockfile, compara el paquete con `npm view nombre@version dist --json` y verifica la caché con `npm cache verify`. Solo si confirmas que el lockfile está desactualizado, regénéralo con una copia previa y revisa sus diferencias. Esto puede cambiar dependencias transitivas.

## 4. Comprueba código y empaquetado

```powershell
npm run typecheck
npm test
npm run lint
npx expo export --platform web --output-dir dist-sdk58-web
npx expo export --platform android --output-dir dist-sdk58-android
```

El lint debe excluir las salidas generadas. Un export comprueba el empaquetado JavaScript; no equivale a compilar o ejecutar un APK/IPA.

## 5. Regenera los proyectos nativos

MaoMec usa app.config.ts y plugins para generar Android/iOS. No reutilices sin revisión un proyecto generado por el SDK anterior. Primero conserva una copia completa fuera del repositorio, especialmente cualquier cambio manual y archivo de firma. Comprueba que la copia existe y que estás en C:\maomec.

Después de respaldar, para regenerar Android desde cero:

```powershell
$env:APP_VARIANT = 'pro'
$env:APP_PLATFORM = 'android'
$env:APP_ENV = 'development'
npx expo prebuild --clean --platform android --no-install
```

`--clean` elimina y regenera la carpeta nativa seleccionada. No lo ejecutes sin respaldo. Para Free cambia APP_VARIANT a `free`; para una distribución cambia APP_ENV a `production`. El script local de build vuelve a aplicar la variante y firma. No copies a ciegas archivos Gradle del SDK anterior sobre los nuevos.

En macOS, con Xcode compatible, regenera iOS de forma equivalente con APP_PLATFORM=ios y `npx expo prebuild --clean --platform ios`. Windows no compila iOS localmente; usa macOS o EAS.

## 6. Genera una app nueva y pruébala

Un cambio de SDK requiere un binario nuevo; no se resuelve únicamente reiniciando Metro ni mediante una actualización JavaScript.

Para probar Android localmente:

```powershell
npx expo run:android
```

Para APK de este proyecto con la firma local configurada:

```powershell
npm run build:apk:pro
# O la variante gratuita:
npm run build:apk:free
```

Para el build remoto iOS ya configurado (requiere cuenta EAS y puede consumir cuota):

```powershell
npm run build:store:ios:pro
```

Estos comandos generan builds; no publican automáticamente en las tiendas. Revisa los perfiles de eas.json. Expo Go no contiene react-native-google-mobile-ads: los anuncios se comprueban con una app compilada. El perfil EAS development requiere expo-dev-client instalado; no lo confundas con un APK normal.

Si cambió el formato de build-versions.json, confirma sus contadores antes de ejecutar los scripts locales. No confundas el SDK de Expo con la versión comercial 1.0.1 ni con versionCode/buildNumber.

Prueba en dispositivo: inicio, navegación, cálculos, módulo de hélices, perfiles guardados, historial, idiomas y tema. En Free verifica anuncios y consentimiento con IDs de prueba; en Pro verifica ausencia de anuncios. Prueba una versión release para detectar problemas de R8/ProGuard.

## 7. Cierra y documenta la actualización

```powershell
npx expo-doctor@latest
npx expo install --check
git diff -- package.json package-lock.json app.config.ts
```

Registra qué pruebas pasaron y qué queda pendiente en dispositivo. Actualiza README, .nvmrc y requisitos de Node cuando corresponda. Conserva el respaldo nativo hasta validar el binario nuevo. Para volver atrás, recupera el commit anterior completo y usa `npm ci`; si se regeneró Android/iOS, recupera también su respaldo o vuelve a generar con el SDK anterior. No uses git reset --hard sobre trabajo sin guardar.
