package com.biofitlab.app.gestionale.service;

import com.biofitlab.app.common.ProfessionistaProperties;
import com.biofitlab.app.common.ResourceNotFoundException;
import com.biofitlab.app.gestionale.entity.ClienteEntity;
import com.biofitlab.app.gestionale.entity.DocumentoEntity;
import com.biofitlab.app.gestionale.entity.DocumentoRigaEntity;
import com.biofitlab.app.gestionale.repository.DocumentoRepository;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class FatturaPdfService {

    private static final DateTimeFormatter DATA_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final DocumentoRepository documentoRepository;
    private final ProfessionistaProperties professionista;

    public FatturaPdfService(DocumentoRepository documentoRepository, ProfessionistaProperties professionista) {
        this.documentoRepository = documentoRepository;
        this.professionista = professionista;
    }

    @Transactional
    public byte[] generaPdf(Long documentoId) {
        DocumentoEntity documento = documentoRepository.findByIdWithRighe(documentoId)
                .orElseThrow(() -> new ResourceNotFoundException("Documento non trovato: " + documentoId));

        String html = costruisciHtml(documento);

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.withHtmlContent(html, null);
            builder.toStream(out);
            builder.run();
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Errore nella generazione del PDF", e);
        }
    }

    private String costruisciHtml(DocumentoEntity documento) {
        String template = leggiTemplate();
        ClienteEntity cliente = documento.getCliente();

        String righeHtml = documento.getRighe().stream()
                .map(this::rigaHtml)
                .collect(Collectors.joining());

        String indirizzoCliente = costruisciIndirizzo(cliente);

        template = template
                .replace("{{NUMERO_PROGRESSIVO}}", documento.getNumero() + "/" + documento.getAnno())
                .replace("{{DATA_EMISSIONE}}", documento.getDataEmissione().format(DATA_FORMAT))
                .replace("{{PROF_NOME}}", nvl(professionista.nome()))
                .replace("{{PROF_INDIRIZZO}}", nvl(professionista.indirizzo()))
                .replace("{{PROF_CF}}", nvl(professionista.codiceFiscale()))
                .replace("{{PROF_PIVA}}", nvl(professionista.partitaIva()))
                .replace("{{CLIENTE_NOME}}", cliente.getUtente().getNome() + " " + cliente.getUtente().getCognome())
                .replace("{{CLIENTE_INDIRIZZO}}", indirizzoCliente)
                .replace("{{CLIENTE_CF}}", nvl(cliente.getCodiceFiscale()))
                .replace("{{CLIENTE_PIVA}}", nvl(cliente.getPartitaIva()))
                .replace("{{RIGHE}}", righeHtml)
                .replace("{{IMPONIBILE}}", documento.getImponibile().toPlainString())
                .replace("{{RIGA_ENPAB}}", documento.isApplicaEnpab()
                        ? riga("Cassa ENPAB 4%", documento.getCassaEnpab()) : "")
                .replace("{{RIGA_IVA}}", !documento.isRegimeForfettario()
                        ? riga("IVA " + documento.getAliquotaIva().toPlainString() + "%", documento.getIva()) : "")
                .replace("{{RIGA_BOLLO}}", documento.getBollo().signum() > 0
                        ? riga("Marca da bollo", documento.getBollo()) : "")
                .replace("{{TOTALE}}", documento.getTotale().toPlainString())
                .replace("{{DICITURA_REGIME}}", documento.isRegimeForfettario()
                        ? "Operazione effettuata ai sensi dell'art. 1, commi 54-89, L. 190/2014 (regime forfettario) - operazione esente IVA."
                        : "")
                .replace("{{IBAN_RIGA}}", professionista.iban() != null && !professionista.iban().isBlank()
                        ? "IBAN per il pagamento: " + professionista.iban() : "");

        return template;
    }

    private String rigaHtml(DocumentoRigaEntity r) {
        return "<tr><td>" + escapeHtml(r.getDescrizione()) + "</td><td style=\"text-align: right;\">"
                + r.getImporto().toPlainString() + " &#8364;</td></tr>";
    }

    private String riga(String etichetta, java.math.BigDecimal valore) {
        return "<tr><td>" + etichetta + "</td><td style=\"text-align: right;\">" + valore.toPlainString() + " &#8364;</td></tr>";
    }

    private String costruisciIndirizzo(ClienteEntity cliente) {
        StringBuilder sb = new StringBuilder();
        if (cliente.getIndirizzo() != null) sb.append(cliente.getIndirizzo());
        if (cliente.getCap() != null || cliente.getCitta() != null) {
            sb.append(", ").append(nvl(cliente.getCap())).append(" ").append(nvl(cliente.getCitta()));
        }
        if (cliente.getProvincia() != null) sb.append(" (").append(cliente.getProvincia()).append(")");
        return sb.toString();
    }

    private String nvl(String value) {
        return Objects.requireNonNullElse(value, "");
    }

    private String escapeHtml(String value) {
        return value == null ? "" : value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    private String leggiTemplate() {
        try (InputStream is = new ClassPathResource("templates/fattura-template.html").getInputStream()) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("Template fattura non trovato", e);
        }
    }
}