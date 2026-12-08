import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { WikipediaExtractResponse, WikipediaSummaryResponse } from '../models/WikipediaModels';

@Injectable({ providedIn: 'root' })
export class WikipediaService {
    private readonly WIKIPEDIA_REST_URL = "https://pt.wikipedia.org/api/rest_v1";
    private readonly WIKIPEDIA_ACTION_URL = "https://pt.wikipedia.org/w/api.php";
    private readonly httpClient = inject(HttpClient);

    /**
     * Obtém o resumo do artigo da cidade (descrição, texto introdutório, imagem e link).
     */
    public getCitySummary(city: string): Observable<WikipediaSummaryResponse> {
        const title = encodeURIComponent(city.trim().replace(/\s+/g, '_'));

        return this.httpClient.get<WikipediaSummaryResponse>(
            `${this.WIKIPEDIA_REST_URL}/page/summary/${title}`
        );
    }

    /**
     * Obtém o texto da seção "Cultura" do artigo da cidade.
     * Retorna null caso o artigo não exista ou não possua essa seção.
     */
    public getCityCulture(city: string): Observable<string | null> {
        const params = new HttpParams()
            .set('action', 'query')
            .set('prop', 'extracts')
            .set('explaintext', '1')
            .set('exsectionformat', 'wiki')
            .set('titles', city.trim())
            .set('redirects', '1')
            .set('format', 'json')
            .set('formatversion', '2')
            .set('origin', '*'); // CORS

        return this.httpClient
            .get<WikipediaExtractResponse>(this.WIKIPEDIA_ACTION_URL, { params })
            .pipe(map(response => {
                const page = response.query.pages[0];
                return page?.missing || !page?.extract
                    ? null
                    : this.extractCultureSection(page.extract);
            }));
    }

    /**
     * Recorta do texto completo apenas a seção de nível 2 que começa com "Cultura".
     */
    private extractCultureSection(fullText: string): string | null {
        const start = fullText.match(/^==\s*Cultura[^=\n]*==\s*$/im);
        if (!start || start.index === undefined) {
            return null;
        }

        const afterHeading = fullText.slice(start.index + start[0].length);
        const nextSection = afterHeading.search(/^==[^=]/m); // próxima seção de nível 2

        const content = nextSection === -1 ? afterHeading : afterHeading.slice(0, nextSection);
        return content.trim() || null;
    }
}
