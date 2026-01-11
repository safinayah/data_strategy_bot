package com.example.afis.service;

import com.example.afis.engine.FingerprintEngine;
import com.example.afis.engine.FingerprintMatcher;
import com.example.afis.model.UserFingerprint;
import com.example.afis.repository.UserFingerprintRepository;
import com.example.afis.repository.UserRepository;
import com.example.afis.model.Finger;
import com.example.afis.model.Hand;
import com.example.afis.model.User;
import com.example.afis.dto.RegisterMultiFingerprintRequest;
import com.example.afis.dto.FingerprintItemRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.dataformat.cbor.CBORFactory;
// SourceAFIS imports only for debug_compare method (diagnostic feature)
import com.machinezoo.sourceafis.FingerprintTemplate;
import com.machinezoo.sourceafis.FingerprintImage;
import com.machinezoo.sourceafis.FingerprintTransparency;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.*;
import java.time.LocalDate;
import java.util.*;
import java.util.Base64;
import java.util.stream.Collectors;

@Service
public class FingerprintService {
    private final UserFingerprintRepository repository;
    private final UserRepository userRepository;
    private final FingerprintEngine fingerprintEngine;
    private static final double MATCH_THRESHOLD = 40.0;
    private static final int MAX_PER_FINGER_HAND = 2;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ObjectMapper cborMapper = new ObjectMapper(new CBORFactory());
    
    public FingerprintService(
            UserFingerprintRepository repository,
            UserRepository userRepository,
            FingerprintEngine fingerprintEngine
    ) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.fingerprintEngine = fingerprintEngine;
    }


    public double compareFingerprints(byte[] probe, byte[] candidate) throws IOException {
        // Create templates from image bytes using the fingerprint engine
        byte[] probeTemplate = fingerprintEngine.createTemplate(probe);
        byte[] candidateTemplate = fingerprintEngine.createTemplate(candidate);
        
        // Compare templates using the engine
        return fingerprintEngine.compareTemplates(probeTemplate, candidateTemplate);
    }
    
    public boolean verifyMatch(byte[] probe, byte[] candidate, double threshold) throws IOException {
        double score = compareFingerprints(probe, candidate);
        return score >= threshold;
    }

    public byte[] readImageFromPath(String pathStr) throws IOException {
        Path path = Paths.get(pathStr);
        if (!Files.exists(path) || !Files.isRegularFile(path)) {
            throw new IOException("File not found or not a regular file: " + pathStr);
        }
        return Files.readAllBytes(path);
    }

    public double compareFingerprintsFromPath(String probePath, String candidatePath) throws IOException {
        byte[] probe = readImageFromPath(probePath);
        byte[] candidate = readImageFromPath(candidatePath);
        return compareFingerprints(probe, candidate);
    }

    public boolean verifyMatchFromPath(String probePath, String candidatePath, double threshold) throws IOException {
        byte[] probe = readImageFromPath(probePath);
        byte[] candidate = readImageFromPath(candidatePath);
        return verifyMatch(probe, candidate, threshold);
    }
    /* ---------------------------------------
        Get The JSON of Uploaded Image LOGIC
      --------------------------------------- */
    public Map<String, Object> getFingerprintTemplateJson(MultipartFile uploaded_image) throws IOException {
        byte[] probeBytes = uploaded_image.getBytes();
        
        // Create template from image bytes using the engine
        byte[] templateBytes = fingerprintEngine.createTemplate(probeBytes);
        
        // Serialize template to JSON using the engine
        String templateJsonString = fingerprintEngine.serializeTemplate(templateBytes);
        Map<String, Object> templateJson = objectMapper.readValue(templateJsonString, Map.class);

        // Build the final response
        Map<String, Object> response = Map.of(
                "message", "Template JSON extracted from uploaded fingerprint image",
                "templateJson", templateJson
        );

        return response;

    }
    /* ---------------------------------------
        REGISTER ONE FINGERPRINT LOGIC
      --------------------------------------- */
    public Map<String, Object> registerFingerprint(
            String fullName,
            LocalDate birthDate,
            String caseDetails,
            MultipartFile uploaded_image,
            String templateJsonString,
            String finger,
            String hand
    ) throws IOException {

        // ----------------------------
        // Parse finger & hand
        // ----------------------------
        Finger fingerEnum = null;
        Hand handEnum = null;

        if (finger != null && !finger.isBlank()) {
            try {
                fingerEnum = Finger.valueOf(finger.toUpperCase());
            } catch (Exception e) {
                throw new IllegalArgumentException(
                        "Invalid finger. Allowed values: THUMB, INDEX, MIDDLE, RING, LITTLE"
                );
            }
        }

        if (hand != null && !hand.isBlank()) {
            try {
                handEnum = Hand.valueOf(hand.toUpperCase());
            } catch (Exception e) {
                throw new IllegalArgumentException(
                        "Invalid hand. Allowed values: LEFT, RIGHT"
                );
            }
        }

        // ----------------------------
        // Deserialize template JSON using the engine
        // ----------------------------
        byte[] templateBytes = fingerprintEngine.createTemplateFromJson(templateJsonString);

        // ----------------------------
        // Validate image
        // ----------------------------
        if (uploaded_image == null || uploaded_image.isEmpty()) {
            throw new IllegalArgumentException("Fingerprint image is required");
        }

        byte[] imageBytes = uploaded_image.getBytes();
        if (imageBytes.length == 0) {
            throw new IllegalArgumentException("Fingerprint image data is empty");
        }

        byte[] imageBytesCopy = Arrays.copyOf(imageBytes, imageBytes.length);

        // ----------------------------
        // Resolve or create User
        // ----------------------------
        User user = userRepository
                .findByFullNameIgnoreCaseAndBirthDate(fullName, birthDate)
                .orElseGet(() ->
                        userRepository.save(
                                User.builder()
                                        .fullName(fullName)
                                        .birthDate(birthDate)
                                        .build()
                        )
                );

        // ----------------------------
        // Save fingerprint
        // ----------------------------
        UserFingerprint saved = repository.save(
                UserFingerprint.builder()
                        .user(user)
                        .caseDetails(caseDetails)
                        .submissionDate(LocalDate.now())
                        .fingerprintTemplate(templateBytes)
                        .fingerprintImage(imageBytesCopy)
                        .finger(fingerEnum)
                        .hand(handEnum)
                        .build()
        );

        // ----------------------------
        // Build response
        // ----------------------------
        String storedTemplateJson = fingerprintEngine.serializeTemplate(saved.getFingerprintTemplate());
        Map<String, Object> inserted = new LinkedHashMap<>();
        inserted.put("fileName", uploaded_image.getOriginalFilename());
        inserted.put("finger", fingerEnum);
        inserted.put("hand", handEnum);
        inserted.put("templateJson", storedTemplateJson);

        return Map.of(
                "fullName", fullName,
                "number of registered fingerprints", 1,
                "registered fingerprints", List.of(inserted),
                "message", "Fingerprint registered successfully for " + fullName
        );
    }

    /* ---------------------------------------
        LATENT REGISTER LOGIC (without personal information)
      --------------------------------------- */
    public Map<String, Object> registerLatentFingerprint(
            MultipartFile uploaded_image,
            String templateJsonString,
            String caseNumber,
            String caseDetails
    ) throws IOException {

        // Convert JSON to template bytes using the engine
        byte[] templateBytes = fingerprintEngine.createTemplateFromJson(templateJsonString);

        // Save to DB - ensure image is always stored
        if (uploaded_image == null || uploaded_image.isEmpty()) {
            throw new IllegalArgumentException("Fingerprint image is required for registration");
        }
        
        byte[] imageBytes = uploaded_image.getBytes();
        if (imageBytes == null || imageBytes.length == 0) {
            throw new IllegalArgumentException("Fingerprint image data is empty");
        }
        
        // Create a defensive copy to ensure data integrity
        byte[] imageBytesCopy = Arrays.copyOf(imageBytes, imageBytes.length);
        
        // Combine case and caseDetails if both provided, otherwise use whichever is available
        String finalCaseDetails = null;
        if (caseDetails != null && !caseDetails.isBlank()) {
            if (caseNumber != null && !caseNumber.isBlank()) {
                finalCaseDetails = "Case: " + caseNumber + " | Details: " + caseDetails;
            } else {
                finalCaseDetails = caseDetails;
            }
        } else if (caseNumber != null && !caseNumber.isBlank()) {
            finalCaseDetails = "Case: " + caseNumber;
        }
        
        // Save fingerprint without User (latent - no personal information)
        UserFingerprint saved = repository.save(
                UserFingerprint.builder()
                        .user(null) // No user - latent registration
                        .caseDetails(finalCaseDetails) // Optional case/case details
                        .submissionDate(LocalDate.now())
                        .fingerprintTemplate(templateBytes)
                        .fingerprintImage(imageBytesCopy)
                        .finger(null) // Unknown finger
                        .hand(null) // Unknown hand
                        .build()
        );
        
        // Verify the image was actually saved
        UserFingerprint verify = repository.findById(saved.getId()).orElse(null);
        if (verify != null) {
            byte[] savedImage = verify.getFingerprintImage();
            if (savedImage == null || savedImage.length == 0) {
                System.err.println("CRITICAL: Image was NOT saved to database for latent fingerprint (ID: " + saved.getId() + ")");
                throw new IllegalStateException("Failed to save fingerprint image to database");
            } else {
                System.out.println("Successfully saved latent fingerprint image (ID: " + saved.getId() + ", size: " + savedImage.length + " bytes)");
            }
        }

        return Map.of(
                "message", "Latent fingerprint registered successfully",
                "id", saved.getId(),
                "submissionDate", saved.getSubmissionDate().toString()
        );
    }

    /* ---------------------------------------
        REGISTER MULTIPLE FINGERPRINTS
       --------------------------------------- */
    public Map<String, Object> registerMultipleFingerprints(
            RegisterMultiFingerprintRequest request,
            MultipartFile[] images
    ) {

        if (images == null || images.length == 0) {
            throw new IllegalArgumentException("No fingerprint images uploaded");
        }

        // ----------------------------
        // 1. Resolve or create User
        // ----------------------------
        User user = userRepository
                .findByFullNameIgnoreCaseAndBirthDate(
                        request.getFullName(),
                        request.getBirthDate()
                )
                .orElseGet(() ->
                        userRepository.save(
                                User.builder()
                                        .fullName(request.getFullName())
                                        .birthDate(request.getBirthDate())
                                        .build()
                        )
                );

        // ----------------------------
        // 2. Group by finger + hand
        // ----------------------------
        Map<String, List<FingerprintItemRequest>> grouped =
                request.getFingerprints().stream()
                        .collect(Collectors.groupingBy(
                                f -> f.getFinger() + "_" + f.getHand()
                        ));

        List<UserFingerprint> toSave = new ArrayList<>();
        List<Map<String, Object>> inserted = new ArrayList<>();
        List<String> warnings = new ArrayList<>();

        // ----------------------------
        // 3. Process each group
        // ----------------------------
        for (List<FingerprintItemRequest> items : grouped.values()) {

            int accepted = 0;

            for (FingerprintItemRequest item : items) {

                if (accepted >= MAX_PER_FINGER_HAND) {
                    warnings.add(
                            "Skipped extra fingerprint for " +
                                    item.getFinger() + " " + item.getHand() +
                                    " (max " + MAX_PER_FINGER_HAND + " allowed)"
                    );
                    continue;
                }

                int imageIndex = item.getImageIndex();

                if (imageIndex < 0 || imageIndex >= images.length) {
                    warnings.add(
                            "Invalid image provided for " +
                                    item.getFinger() + " " + item.getHand()
                    );
                    continue;
                }

                MultipartFile image = images[imageIndex];
                String fileName = image.getOriginalFilename();

                try {
                    byte[] imageBytes = image.getBytes();

                    if (imageBytes.length == 0) {
                        warnings.add(
                                "Empty image file '" + fileName + "'"
                        );
                        continue;
                    }

                    // Build template from visualization JSON using the engine
                    byte[] templateBytes = fingerprintEngine.createTemplateFromJson(item.getTemplateJson().toString());

                    UserFingerprint entity = UserFingerprint.builder()
                            .user(user)
                            .submissionDate(LocalDate.now())
                            .caseDetails(request.getCaseDetails())
                            .finger(item.getFinger())
                            .hand(item.getHand())
                            .fingerprintTemplate(templateBytes)
                            .fingerprintImage(
                                    Arrays.copyOf(imageBytes, imageBytes.length)
                            )
                            .build();

                    toSave.add(entity);

                    inserted.add(Map.of(
                            "fileName", fileName,
                            "finger", item.getFinger(),
                            "hand", item.getHand(),
                            "templateJson", item.getTemplateJson()
                    ));

                    accepted++;

                } catch (Exception e) {
                    warnings.add(
                            "Failed to process image file '" + fileName + "'"
                    );
                }
            }
        }

        // ----------------------------
        // 4. Bulk DB insert
        // ----------------------------
        if (!toSave.isEmpty()) {
            repository.saveAll(toSave);
        }

        return Map.of(
                "fullName", request.getFullName(),
                "number of registered fingerprints", toSave.size(),
                "registered fingerprints", inserted,
                "warnings", warnings,
                "message",
                toSave.size() +
                        " fingerprint(s) registered successfully for " +
                        request.getFullName()
        );
    }


    /* ---------------------------------------
       MATCH LOGIC
     --------------------------------------- */
    public Map<String, Object> matchFingerprint(MultipartFile uploaded_image, int topN) throws IOException {
        byte[] probeBytes = uploaded_image.getBytes();
        
        // Create template from probe image using the engine
        byte[] probeTemplate = fingerprintEngine.createTemplate(probeBytes);
        
        // Create matcher for efficient batch comparison
        FingerprintMatcher matcher = fingerprintEngine.createMatcher(probeTemplate);

        List<UserFingerprint> all = repository.findAll();
        List<Map<String, Object>> scoredResults = new ArrayList<>();

        for (UserFingerprint candidate : all) {
            // Debug: Check if image exists before processing
            byte[] candidateImage = candidate.getFingerprintImage();
            if (candidateImage == null || candidateImage.length == 0) {
                System.err.println("WARNING: Candidate fingerprint " + candidate.getId() + " for user '" + (candidate.getUser() != null ? candidate.getUser().getFullName() : "unknown") + "' has no image stored");

            }
            
            // Match using the candidate's template bytes
            byte[] candidateTemplate = candidate.getFingerprintTemplate();
            double score = matcher.match(candidateTemplate);
            if (score > MATCH_THRESHOLD) {
                Map<String, Object> matchData = buildUserRecordData(candidate, candidateTemplate);
                matchData.put("score", score);
                scoredResults.add(matchData);
            }
        }

        // Sort by score descending and limit top N
        List<Map<String, Object>> topMatches = scoredResults.stream()
                .sorted((a, b) -> Double.compare((double) b.get("score"), (double) a.get("score")))
                .limit(topN)
                .collect(Collectors.toList());

        return Map.of(
                "message", topMatches.isEmpty() ? "No match found" : "Top " + topMatches.size() + " matches found",
                "results", topMatches,
                "matches_count", topMatches.size()
        );
    }

    /* ---------------------------------------
       UTIL: Build visualization for FE
     ---------------------------------------*/
    private Map<String, Object> buildUserRecordData(UserFingerprint record, byte[] templateBytes) throws IOException {
        Map<String, Object> result = new LinkedHashMap<>();
        User user = record.getUser();
        result.put("id", record.getId());
        
        // For regular fingerprints: include user_id
        // For latent fingerprints: include case_id (using fingerprint ID as case identifier)
        if (user != null) {
            result.put("user_id", user.getId());
        } else {
            result.put("case_id", record.getId());
        }
        
        result.put("full_name", user != null ? user.getFullName() : null);
        result.put("birth_date", user != null ? user.getBirthDate() : null);
        result.put("submission_date", record.getSubmissionDate());
        result.put("case_details", record.getCaseDetails());
        result.put("finger", record.getFinger());
        result.put("hand", record.getHand());

        // Handle null or empty fingerprint image
        byte[] imageBytes = record.getFingerprintImage();
        if (imageBytes != null && imageBytes.length > 0) {
            try {
                // Convert TIF to PNG if needed (browsers can't display TIF directly)
                byte[] pngBytes = convertToPngIfNeeded(imageBytes);
                String base64Image = Base64.getEncoder().encodeToString(pngBytes);
                // NOTE: Frontend expects the key name `imageBase64`
                result.put("imageBase64", base64Image);
            } catch (Exception e) {
                // Log error but don't fail the entire response
                System.err.println("Error encoding image for fingerprint " + record.getId() + ": " + e.getMessage());
                e.printStackTrace();
                result.put("imageBase64", "");
            }
        } else {
            // Log warning when image is missing
            String userName = user != null ? user.getFullName() : "Latent (ID: " + record.getId() + ")";
            System.err.println("Warning: Fingerprint " + record.getId() + " (" + userName + ") has no fingerprint image stored");
            result.put("imageBase64", "");
        }

        // Convert saved template to Json using the engine
        String templateJsonString = fingerprintEngine.serializeTemplate(templateBytes);
        Map<String, Object> templateJson = objectMapper.readValue(templateJsonString, Map.class);
        result.put("templateJson", templateJson);
        return result;
    }

    /* ---------------------------------------
       UTIL: Convert image to PNG format if it's TIF/TIFF
       Browsers cannot display TIF files, so we convert to PNG
     ---------------------------------------*/
    private byte[] convertToPngIfNeeded(byte[] imageBytes) throws IOException {
        try {
            // Try to read the image
            ByteArrayInputStream bais = new ByteArrayInputStream(imageBytes);
            BufferedImage image = ImageIO.read(bais);
            
            if (image == null) {
                // If ImageIO can't read it, return original bytes (might be corrupted or unsupported format)
                System.err.println("Warning: Could not read image format, returning original bytes");
                return imageBytes;
            }
            
            // Check if it's already PNG by checking the first bytes (PNG signature: 89 50 4E 47)
            if (imageBytes.length >= 4 && 
                imageBytes[0] == (byte)0x89 && 
                imageBytes[1] == 0x50 && 
                imageBytes[2] == 0x4E && 
                imageBytes[3] == 0x47) {
                // Already PNG, return as-is
                return imageBytes;
            }
            
            // Convert to PNG
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "png", baos);
            return baos.toByteArray();
            
        } catch (Exception e) {
            // If conversion fails, log and return original bytes
            System.err.println("Warning: Failed to convert image to PNG: " + e.getMessage());
            return imageBytes;
        }
    }

    /* ---------------------------------------
       UPDATE: Update template from edited visualization JSON
     --------------------------------------- */
    public UserFingerprint updateFingerprintFromVisualization(Long id, String visualizationJson) throws IOException {
        // Deserialize JSON to template bytes using the engine
        byte[] updatedTemplateBytes = fingerprintEngine.createTemplateFromJson(visualizationJson);
        return repository.findById(id)
                .map(fingerprint  -> {
                    fingerprint .setFingerprintTemplate(updatedTemplateBytes);
                    return repository.save(fingerprint );
                })
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + id));
    }

    /*
    Todo: This method need to be updated after the new schema change, not used for now

    public UserFingerprint updateFingerprintFromVisualizationByFullName(String fullName, String visualizationJson) {
        FingerprintTemplate updatedTemplate = new FingerprintTemplate().deserialize(visualizationJson);

        List<UserFingerprint> users = repository.findByFullNameIgnoreCase(fullName);
        if (users.isEmpty()) {
            throw new IllegalArgumentException("User not found: " + fullName);
        }
        // Update the first match (or you could throw if multiple matches exist)
        UserFingerprint user = users.get(0);
        user.setFingerprintTemplate(updatedTemplate.toByteArray());
        return repository.save(user);
    }
    */


    /* ---------------------------------------
       UTIL: Convert template to visualization JSON
     --------------------------------------- */
    public String templateToVisualizationJson(byte[] templateBytes) throws IOException {
        return fingerprintEngine.serializeTemplate(templateBytes);
    }

    /* ---------------------------------------------------------
   DEBUG COMPARE: Detailed matching between two images
   Returns: Score + Clouds, Root, Pairing Graph, & Score Components
 --------------------------------------------------------- */
    /**
     * SOURCEAFIS DIAGNOSTIC FIELDS SUMMARY:
     * * minutia_cloud_probe / candidate:
     * The "Raw" extraction result. Contains every potential ridge ending and bifurcation
     * found before any filtering. High noise here suggests a need for better GIMP Normalization.
     *
     * removed_minutiae:
     * Points the algorithm identified as "false" or "noise" (e.g., sweat pores or ridge breaks)
     * and deleted. Vital for verifying if pre-processing is reducing algorithmic workload.
     *
     * top_minutiae:
     * The "Elite" list. The highest quality, most reliable points selected after
     * pruning. These are the primary features used to begin the matching process.
     *
     * shuffled_minutiae:
     * The top_minutiae list re-ordered to ensure a wide spatial distribution.
     * This helps the matcher find an "anchor" across different areas of the finger.
     *
     * edge_table:
     * A geometric map of neighbor relationships. For every minutia, it stores the
     * distance (pixels) and relative angles to its nearest neighbors. This makes
     * the match rotation-invariant (works even if the finger is tilted).
     *
     * root_minutiae:
     * The "First Match." The specific pair of points (one from each image) that
     * the algorithm successfully aligned to lock the two prints together.
     *
     * pairing_graph:
     * The "Evidence Tree." A detailed list of all minutiae pairs that successfully
     * lined up based on the root_minutiae alignment.
     *
     * score_components:
     * The mathematical breakdown of the final score, showing how much weight was
     * given to minutia count vs. geometric accuracy vs. ridge type matching.
     */
    public Map<String, Object> debug_compare(MultipartFile probeFile, MultipartFile candidateFile) throws IOException {

        // 1. Prepare images (Consistent with your 500 DPI standard)
        byte[] probeBytes = probeFile.getBytes();
        byte[] candidateBytes = candidateFile.getBytes();

        FingerprintImage probeImg = new FingerprintImage().dpi(500).decode(probeBytes);
        FingerprintImage candImg = new FingerprintImage().dpi(500).decode(candidateBytes);

        Map<String, Object> transparencyData = new LinkedHashMap<>();

        // 2. Wrap extraction and matching in Transparency
        try (FingerprintTransparency transparency = new FingerprintTransparency() {
            @Override
            public void take(String key, String mime, byte[] data) {
                // Updated to use the exact keys from SourceAFIS documentation
                Set<String> requestedKeys = Set.of(
                        "removed-minutia-clouds",  // Minutia Cloud
                        "top-minutiae",        // High-quality filtered minutiae
                        "shuffled-minutiae",   // Final prioritized list for matching
                        "edge-table",          // Neighbor connections
                        "roots",               // Root minutiae (Note: Key is 'roots', not 'root-minutiae')
                        "pairing",             // Pairing graph (Note: Key is 'pairing', not 'pairing-graph')
                        "score"                // Score components (Note: Key is 'score', not 'score-components')
                );

                if (requestedKeys.contains(key)) {
                    try {
                        // Decode binary CBOR data to Java Object
                        Object decoded = cborMapper.readValue(data, Object.class);

                        // Map to your preferred terminology
                        String friendlyKey = switch(key) {

                            case "removed-minutia-clouds" -> "Minutia_clouds";
                            case "top-minutiae" -> "top_minutiae";
                            case "edge-table" -> "edge_table";
                            case "roots" -> "root_minutiae";
                            case "pairing" -> "pairing_graph";
                            case "score" -> "score_components";
                            default -> key.replace("-", "_");
                        };

                        transparencyData.put(friendlyKey, decoded);
                    } catch (IOException e) {
                        transparencyData.put(key, "Error decoding CBOR data");
                    }
                }
            }
        }) {
            // 3. Algorithm Execution
            FingerprintTemplate probeTemplate = new FingerprintTemplate(probeImg);
            FingerprintTemplate candTemplate = new FingerprintTemplate(candImg);

            com.machinezoo.sourceafis.FingerprintMatcher matcher = new com.machinezoo.sourceafis.FingerprintMatcher(probeTemplate);
            double similarityScore = matcher.match(candTemplate);

            // 4. Final Consistent Response
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("message", "Detailed diagnostic comparison completed");
            response.put("score", similarityScore);
            response.put("isMatch", similarityScore >= MATCH_THRESHOLD);
            response.put("debug_details", transparencyData);

            return response;
        }
    }
}
