// The app carries its own copy of the calculator website (no Chrome, no internet needed).
// Before every build, the "copyWebApp" step below copies the website files from the folder
// above "android" into the app, so the app always matches the website you have here.
plugins {
    id("com.android.application")
}

android {
    namespace = "io.github.nijinephro.nephrocalc"
    compileSdk = 37

    defaultConfig {
        // Same package name as before. It is permanent once uploaded to Google Play.
        applicationId = "io.github.nijinephro.nephrocalc"
        minSdk = 24
        // Google Play requires a recent target; 36 (Android 16) is accepted until Aug 2027.
        targetSdk = 36
        // Raise versionCode by 1 (and update versionName) for every upload to Google Play.
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    sourceSets {
        getByName("main") {
            // The copied website (see copyWebApp below) becomes the app's assets folder.
            assets.directories.add("build/webapp")
        }
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.18.0")
    implementation("androidx.activity:activity:1.13.1")
}

// The website files the app needs. tests/android.test.js checks this list against sw.js.
val webAppFiles = listOf(
    "index.html", "kidney.html", "guides.html", "privacy.html", "manifest.webmanifest",
    "css/**", "js/**", "icons/**"
)

val copyWebApp = tasks.register<Sync>("copyWebApp") {
    from(rootProject.projectDir.parentFile) { include(webAppFiles) }
    into(layout.buildDirectory.dir("webapp/www"))
}

tasks.named("preBuild") { dependsOn(copyWebApp) }
