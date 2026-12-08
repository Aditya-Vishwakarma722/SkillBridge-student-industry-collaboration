package com.skillbridge.backend.sandbox.service;

import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.sandbox.dto.request.CodeExecuteRequest;
import com.skillbridge.backend.sandbox.dto.response.CodeExecuteResponse;
import com.skillbridge.backend.sandbox.runner.Judge0Client;
import com.skillbridge.backend.sandbox.runner.NativeProcessSandboxRunner;
import com.skillbridge.backend.sandbox.runner.TestHarnessBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class SandboxExecutionService {

    private final Judge0Client judge0Client;
    private final NativeProcessSandboxRunner nativeRunner;
    private final TestHarnessBuilder harnessBuilder;
    private final boolean nativeFallback;

    public SandboxExecutionService(Judge0Client judge0Client,
                                   NativeProcessSandboxRunner nativeRunner,
                                   TestHarnessBuilder harnessBuilder,
                                   @Value("${skillbridge.sandbox.native-fallback:true}") boolean nativeFallback) {
        this.judge0Client = judge0Client;
        this.nativeRunner = nativeRunner;
        this.harnessBuilder = harnessBuilder;
        this.nativeFallback = nativeFallback;
    }

    public CodeExecuteResponse executeRaw(CodeExecuteRequest request) {
        String lang = request.language().trim().toLowerCase(Locale.ROOT);
        if (!Judge0Client.LANGUAGE_IDS.containsKey(lang)) {
            throw new BusinessRuleException("Unsupported language: " + request.language());
        }
        if (request.sourceCode().trim().isEmpty()) {
            throw new BusinessRuleException("Source code is empty.");
        }

        try {
            return judge0Client.execute(lang, request.sourceCode(), request.stdin());
        } catch (Exception remoteErr) {
            if (!nativeFallback) {
                return new CodeExecuteResponse(false, 13, "Sandbox Unavailable", "",
                        remoteErr.getMessage(), "", 0, "Judge0 CE API", null);
            }
            return nativeRunner.execute(lang, request.sourceCode(), request.stdin(), remoteErr.getMessage());
        }
    }

    public CodeExecuteResponse executeHarness(String language,
                                              String userCode,
                                              String starterCode,
                                              List<Map<String, Object>> testInputs) {
        String wrapped = harnessBuilder.buildHarness(language, userCode, starterCode, testInputs);
        return executeRaw(new CodeExecuteRequest(language, wrapped, ""));
    }

    public List<TestHarnessBuilder.HarnessCaseOutput> parseOutputs(String stdout, int count) {
        return harnessBuilder.parseStdout(stdout, count);
    }

    public boolean compareOutputs(Object expected, Object actual) {
        return harnessBuilder.deepEquals(expected, actual);
    }

    public Object parseJsonOrRaw(String json) {
        return harnessBuilder.parseJsonOrRaw(json);
    }

    public Map<String, Object> parseJsonMap(String json) {
        return harnessBuilder.parseJsonMap(json);
    }
}
