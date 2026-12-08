package com.skillbridge.backend.sandbox.runner;

import com.skillbridge.backend.sandbox.dto.response.CodeExecuteResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.TimeUnit;

@Component
public class NativeProcessSandboxRunner {

    private final long compileTimeoutMs;
    private final long runTimeoutMs;

    public NativeProcessSandboxRunner(@Value("${skillbridge.sandbox.compile-timeout-ms:10000}") long compileTimeoutMs,
                                      @Value("${skillbridge.sandbox.run-timeout-ms:4500}") long runTimeoutMs) {
        this.compileTimeoutMs = compileTimeoutMs;
        this.runTimeoutMs = runTimeoutMs;
    }

    public CodeExecuteResponse execute(String language, String sourceCode, String stdin, String fallbackReason) {
        String lang = language == null ? "" : language.trim().toLowerCase(Locale.ROOT);
        long t0 = System.currentTimeMillis();
        Path workDir = null;
        try {
            workDir = Files.createTempDirectory("sb_exec_");
            boolean isWindows = System.getProperty("os.name", "").toLowerCase(Locale.ROOT).contains("win");

            return switch (lang) {
                case "javascript" -> {
                    Path file = workDir.resolve("main.js");
                    Files.writeString(file, sourceCode, StandardCharsets.UTF_8);
                    ExecResult r = exec(List.of("node", file.toString()), workDir, stdin, runTimeoutMs);
                    yield toResponse(r, System.currentTimeMillis() - t0, "Local Sandbox (Node.js)", fallbackReason);
                }
                case "python" -> {
                    Path file = workDir.resolve("main.py");
                    Files.writeString(file, sourceCode, StandardCharsets.UTF_8);
                    ExecResult r = exec(List.of("python", file.toString()), workDir, stdin, runTimeoutMs);
                    if (!r.ok && r.stderr.contains("CreateProcess error=2")) {
                        r = exec(List.of("python3", file.toString()), workDir, stdin, runTimeoutMs);
                    }
                    yield toResponse(r, System.currentTimeMillis() - t0, "Local Sandbox (Python 3)", fallbackReason);
                }
                case "c" -> {
                    Path src = workDir.resolve("main.c");
                    Path bin = workDir.resolve(isWindows ? "main.exe" : "main");
                    Files.writeString(src, sourceCode, StandardCharsets.UTF_8);
                    ExecResult comp = exec(List.of("gcc", src.toString(), "-O2", "-lm", "-o", bin.toString()),
                            workDir, null, compileTimeoutMs);
                    if (!comp.ok) {
                        yield new CodeExecuteResponse(false, 6, "Compilation Error", "", "",
                                comp.stderr.isBlank() ? comp.stdout : comp.stderr,
                                System.currentTimeMillis() - t0, "Local Sandbox (GCC C)", fallbackReason);
                    }
                    ExecResult run = exec(List.of(bin.toString()), workDir, stdin, runTimeoutMs);
                    yield toResponse(run, System.currentTimeMillis() - t0, "Local Sandbox (GCC C)", fallbackReason);
                }
                case "cpp" -> {
                    Path src = workDir.resolve("main.cpp");
                    Path bin = workDir.resolve(isWindows ? "main.exe" : "main");
                    Files.writeString(src, sourceCode, StandardCharsets.UTF_8);
                    ExecResult comp = exec(List.of("g++", src.toString(), "-std=c++17", "-O2", "-o", bin.toString()),
                            workDir, null, compileTimeoutMs);
                    if (!comp.ok) {
                        yield new CodeExecuteResponse(false, 6, "Compilation Error", "", "",
                                comp.stderr.isBlank() ? comp.stdout : comp.stderr,
                                System.currentTimeMillis() - t0, "Local Sandbox (G++ C++17)", fallbackReason);
                    }
                    ExecResult run = exec(List.of(bin.toString()), workDir, stdin, runTimeoutMs);
                    yield toResponse(run, System.currentTimeMillis() - t0, "Local Sandbox (G++ C++17)", fallbackReason);
                }
                case "java" -> {
                    Path src = workDir.resolve("Main.java");
                    Files.writeString(src, sourceCode, StandardCharsets.UTF_8);
                    ExecResult comp = exec(List.of("javac", src.toString()), workDir, null, compileTimeoutMs);
                    if (!comp.ok) {
                        yield new CodeExecuteResponse(false, 6, "Compilation Error", "", "",
                                comp.stderr.isBlank() ? comp.stdout : comp.stderr,
                                System.currentTimeMillis() - t0, "Local Sandbox (OpenJDK)", fallbackReason);
                    }
                    ExecResult run = exec(List.of("java", "-cp", workDir.toString(), "Main"),
                            workDir, stdin, runTimeoutMs);
                    yield toResponse(run, System.currentTimeMillis() - t0, "Local Sandbox (OpenJDK)", fallbackReason);
                }
                default -> new CodeExecuteResponse(false, 0, "Unsupported Language", "",
                        "Unsupported language: " + language, "", 0, "Local Sandbox", fallbackReason);
            };
        } catch (IOException ex) {
            return new CodeExecuteResponse(false, 13, "Internal Error", "", ex.getMessage(), "",
                    System.currentTimeMillis() - t0, "Local Sandbox", fallbackReason);
        } finally {
            deleteQuietly(workDir);
        }
    }

    private CodeExecuteResponse toResponse(ExecResult r, long elapsedMs, String engine, String fallbackReason) {
        String desc = r.ok ? "Accepted" : (r.timedOut ? "Time Limit Exceeded" : "Runtime Error");
        int statusId = r.ok ? 3 : (r.timedOut ? 5 : 11);
        return new CodeExecuteResponse(r.ok, statusId, desc, r.stdout, r.stderr, "", elapsedMs, engine, fallbackReason);
    }

    private ExecResult exec(List<String> cmd, Path cwd, String stdin, long timeoutMs) {
        try {
            ProcessBuilder pb = new ProcessBuilder(cmd);
            pb.directory(cwd.toFile());
            Process process = pb.start();
            if (stdin != null && !stdin.isEmpty()) {
                try (OutputStream os = process.getOutputStream()) {
                    os.write(stdin.getBytes(StandardCharsets.UTF_8));
                    os.flush();
                }
            } else {
                process.getOutputStream().close();
            }

            boolean finished = process.waitFor(timeoutMs, TimeUnit.MILLISECONDS);
            if (!finished) {
                process.destroyForcibly();
                return new ExecResult(false, true, "", "Execution timed out after " + timeoutMs + " ms");
            }
            String stdout = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            String stderr = new String(process.getErrorStream().readAllBytes(), StandardCharsets.UTF_8);
            return new ExecResult(process.exitValue() == 0, false, stdout, stderr);
        } catch (Exception ex) {
            return new ExecResult(false, false, "", ex.getMessage() != null ? ex.getMessage() : "Process error");
        }
    }

    private void deleteQuietly(Path dir) {
        if (dir == null) return;
        try (var stream = Files.walk(dir)) {
            stream.sorted(Comparator.reverseOrder()).forEach(p -> {
                try {
                    Files.deleteIfExists(p);
                } catch (IOException ignored) {
                }
            });
        } catch (IOException ignored) {
        }
    }

    private record ExecResult(boolean ok, boolean timedOut, String stdout, String stderr) {
    }
}
