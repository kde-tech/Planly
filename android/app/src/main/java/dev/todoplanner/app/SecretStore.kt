package dev.todoplanner.app

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/**
 * 위젯 키 보관함.
 * 키는 Android Keystore(기기 보안 칩) 안의 AES-256 키로 암호화(AES-GCM)해서 앱 전용 저장소에 둔다.
 * 암호화에 쓰는 키는 기기 밖으로 꺼낼 수 없으므로, 저장 파일만 빼내서는 위젯 키를 알 수 없다.
 * (EncryptedSharedPreferences와 같은 방식. 그 라이브러리는 지원이 끝나서 직접 구현했다.)
 */
object SecretStore {
    private const val ALIAS = "planly_widget_key_v1"
    private const val PREFS = "secure_store"
    private const val FIELD = "widget_key"
    private val KEY_RE = Regex("^pwk\\.[A-Za-z0-9_-]{43}$")

    fun isValidKey(key: String?): Boolean = key != null && KEY_RE.matches(key)

    private fun prefs(ctx: Context) = ctx.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    private fun aesKey(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey(ALIAS, null) as? SecretKey)?.let { return it }
        val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        gen.init(
            KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build()
        )
        return gen.generateKey()
    }

    /** 저장. 이미 같은 키면 false (바뀐 것이 없음) */
    @Synchronized
    fun setKey(ctx: Context, key: String): Boolean {
        if (!isValidKey(key)) return false
        if (getKey(ctx) == key) return false
        val cipher = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, aesKey()) }
        val ct = cipher.doFinal(key.toByteArray(Charsets.UTF_8))
        val packed = Base64.encodeToString(cipher.iv, Base64.NO_WRAP) + ":" + Base64.encodeToString(ct, Base64.NO_WRAP)
        prefs(ctx).edit().putString(FIELD, packed).apply()
        return true
    }

    @Synchronized
    fun getKey(ctx: Context): String? {
        val packed = prefs(ctx).getString(FIELD, null) ?: return null
        return try {
            val (iv, ct) = packed.split(":").map { Base64.decode(it, Base64.NO_WRAP) }
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
                .apply { init(Cipher.DECRYPT_MODE, aesKey(), GCMParameterSpec(128, iv)) }
            String(cipher.doFinal(ct), Charsets.UTF_8).takeIf { isValidKey(it) }
        } catch (e: Exception) {
            null        // 기기 초기화·복원 등으로 풀 수 없게 된 값: 없는 것으로 본다 (앱을 열면 다시 받는다)
        }
    }

    fun hasKey(ctx: Context): Boolean = getKey(ctx) != null

    @Synchronized
    fun clear(ctx: Context) {
        prefs(ctx).edit().clear().apply()
        try {
            KeyStore.getInstance("AndroidKeyStore").apply { load(null) }.deleteEntry(ALIAS)
        } catch (e: Exception) { /* 없으면 그만 */ }
    }
}
