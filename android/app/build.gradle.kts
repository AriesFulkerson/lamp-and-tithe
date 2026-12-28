plugins { id("com.android.application") }

android {
    namespace = "com.pyroproductions.lampandtithe"
    compileSdk = 37
    defaultConfig {
        applicationId = "com.pyroproductions.lampandtithe"
        minSdk = 26
        targetSdk = 36
        versionCode = 9
        versionName = "0.2.7"
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            // Test builds only: signed with this computer's own test key. A store release needs a real key, kept outside the repo.
            signingConfig = signingConfigs.getByName("debug")
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
