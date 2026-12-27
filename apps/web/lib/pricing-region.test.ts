import assert from "node:assert/strict";
import test from "node:test";
import { regionalCurrency } from "./pricing-region";

test("only euro-area countries use EUR, Brazil uses BRL, unknown countries use USD", () => {
	const headers = new Headers({ "accept-language": "pt-BR", "x-currency": "brl" });
	assert.equal(regionalCurrency(headers), "usd");
	for (const country of "AT BE BG HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES".split(" ")) {
		headers.set("CF-IPCountry", country);
		assert.equal(regionalCurrency(headers), "eur", country);
	}
	headers.set("accept-language", "de");
	headers.set("CF-IPCountry", "br");
	assert.equal(regionalCurrency(headers), "brl");
	for (const country of ["GB","DK","PL","SE","CH","US","XX","T1","BR,DE",""]) {
		headers.set("CF-IPCountry", country);
		assert.equal(regionalCurrency(headers), "usd", country);
	}
});
