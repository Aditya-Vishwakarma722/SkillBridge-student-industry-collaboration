package com.skillbridge.backend.application.controller;

import com.skillbridge.backend.application.dto.response.OfferLetterResponse;
import com.skillbridge.backend.application.service.OfferService;
import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/offers")
public class OfferController {

    private final OfferService offerService;

    public OfferController(OfferService offerService) {
        this.offerService = offerService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<List<OfferLetterResponse>>> myOffers(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(offerService.listOffersForStudent(principal.getActorId())));
    }

    @GetMapping("/company")
    @PreAuthorize("hasRole('COMPANY')")
    public ResponseEntity<ApiResponse<List<OfferLetterResponse>>> companyOffers(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(offerService.listOffersForCompany(principal.getActorId())));
    }

    @PatchMapping("/{offerId}/accept")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<OfferLetterResponse>> acceptOffer(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String offerId) {
        return ResponseEntity.ok(ApiResponse.ok("Offer accepted",
                offerService.updateOfferStatus(principal.getActorId(), offerId, "ACCEPTED")));
    }

    @PatchMapping("/{offerId}/decline")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<OfferLetterResponse>> declineOffer(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String offerId) {
        return ResponseEntity.ok(ApiResponse.ok("Offer declined",
                offerService.updateOfferStatus(principal.getActorId(), offerId, "DECLINED")));
    }

    @GetMapping("/verify/{credentialCode}")
    public ResponseEntity<ApiResponse<OfferLetterResponse>> verifyOffer(@PathVariable String credentialCode) {
        return ResponseEntity.ok(ApiResponse.ok("Offer credential verified",
                offerService.verifyCredential(credentialCode)));
    }
}
