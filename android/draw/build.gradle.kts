// 위젯 그리기 코드 (순수 Kotlin). 안드로이드 앱과 PC 미리 보기가 같은 코드를 쓴다.
plugins {
    id("org.jetbrains.kotlin.jvm")
}

java {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
}
kotlin {
    compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) }
}

// PC 미리 보기: gradlew :draw:preview -Pout=폴더  → 같은 그리기 코드로 PNG를 만든다 (preview.cmd가 부른다)
tasks.register<JavaExec>("preview") {
    group = "verification"
    description = "위젯 그림을 PNG로 만든다"
    classpath = sourceSets["test"].runtimeClasspath
    mainClass.set("dev.todoplanner.draw.PreviewKt")
    args(providers.gradleProperty("out").getOrElse(layout.buildDirectory.dir("preview").get().asFile.path))
    systemProperty("java.awt.headless", "true")
    systemProperty("file.encoding", "UTF-8")
}
