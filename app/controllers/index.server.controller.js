// The radio buttons send these numbers for each unit.
const CELSIUS = 1;
const FAHRENHEIT = 2;
const KELVIN = 3;
const RANKINE = 4;

// The keys used in formData.fromUnit / formData.toUnit, and the symbol shown in answers.
// Kelvin is an absolute scale, so it is written "K", not "°K".
const UNITS = {
    [CELSIUS]: { key: 'celsius', symbol: '°C' },
    [FAHRENHEIT]: { key: 'fahrenheit', symbol: '°F' },
    [KELVIN]: { key: 'kelvin', symbol: 'K' },
    [RANKINE]: { key: 'rankine', symbol: '°R' },
};

// Every conversion: how to calculate it, and the formula shown under the answer.
// The keys are "from-to", using the numbers above.
const CONVERSIONS = {
    [`${CELSIUS}-${FAHRENHEIT}`]: { convert: (c) => c * (9 / 5) + 32, formula: '[°F] = [°C] × 9/5 + 32' },
    [`${CELSIUS}-${KELVIN}`]: { convert: (c) => c + 273.15, formula: '[K] = [°C] + 273.15' },
    [`${CELSIUS}-${RANKINE}`]: { convert: (c) => (c + 273.15) * (9 / 5), formula: '[°R] = ([°C] + 273.15) × 9/5' },

    [`${FAHRENHEIT}-${CELSIUS}`]: { convert: (f) => (f - 32) * (5 / 9), formula: '[°C] = ([°F] − 32) × 5/9' },
    [`${FAHRENHEIT}-${KELVIN}`]: { convert: (f) => (f + 459.67) * (5 / 9), formula: '[K] = ([°F] + 459.67) × 5/9' },
    [`${FAHRENHEIT}-${RANKINE}`]: { convert: (f) => f + 459.67, formula: '[°R] = [°F] + 459.67' },

    [`${KELVIN}-${CELSIUS}`]: { convert: (k) => k - 273.15, formula: '[°C] = [K] − 273.15' },
    [`${KELVIN}-${FAHRENHEIT}`]: { convert: (k) => k * (9 / 5) - 459.67, formula: '[°F] = [K] × 9/5 − 459.67' },
    [`${KELVIN}-${RANKINE}`]: { convert: (k) => k * (9 / 5), formula: '[°R] = [K] × 9/5' },

    [`${RANKINE}-${CELSIUS}`]: { convert: (r) => (r - 491.67) * (5 / 9), formula: '[°C] = ([°R] − 491.67) × 5/9' },
    [`${RANKINE}-${FAHRENHEIT}`]: { convert: (r) => r - 459.67, formula: '[°F] = [°R] − 459.67' },
    [`${RANKINE}-${KELVIN}`]: { convert: (r) => r * (5 / 9), formula: '[K] = [°R] × 5/9' },
};

// GET: show the form. After a POST, the session holds the submitted values and the answer
// (or the errors) for one display, so refreshing the page shows an empty form again.
exports.render = function (req, res) {
    const formDataErrorObject = req.session?.formDataErrorObject || getFormDataErrorObject();

    if (req.session) {
        req.session.formDataErrorObject = null;
    }

    res.render('index', { formDataErrorObject });
};

// POST: validate the form, convert the temperature, keep the result in the session,
// then redirect back to the GET (Post/Redirect/Get, so a refresh doesn't resubmit the form).
exports.calculate = function (req, res) {
    const formDataErrorObject = getFormDataErrorObject();
    const body = req.body || {};

    validateRequest(body, formDataErrorObject);

    if (formDataErrorObject.formErrors.messages.length === 0) {
        const result = convert(Number(body.convertTemperature), Number(body.fromRadios), Number(body.toRadios));
        formDataErrorObject.formData.convertedAnswer = result.answer;
        formDataErrorObject.formData.conversionFormula = result.formula;
    }

    req.session.formDataErrorObject = formDataErrorObject;
    res.redirect('/');
};

// Convert a temperature from one unit to another. Returns the number, the text of the answer
// and the formula used. Exported so the tests can check every conversion.
const convert = function (value, from, to) {
    const conversion = CONVERSIONS[`${from}-${to}`];
    const result = conversion.convert(value);
    return {
        result,
        answer: `${value.toFixed(2)}${UNITS[from].symbol} = ${result.toFixed(2)}${UNITS[to].symbol}`,
        formula: conversion.formula,
    };
};
exports.convert = convert;
exports.UNITS = { CELSIUS, FAHRENHEIT, KELVIN, RANKINE };

// The empty form: no values, no unit checked, no errors.
const getFormDataErrorObject = function () {
    return {
        formData: {
            amountToConvert: '',
            fromUnit: { celsius: '', fahrenheit: '', kelvin: '', rankine: '' },
            toUnit: { celsius: '', fahrenheit: '', kelvin: '', rankine: '' },
            convertedAnswer: '',
            conversionFormula: '',
        },
        formErrors: {
            convertClass: '',
            fromClass: '',
            toClass: '',
            messages: [],
        },
    };
};

// Check every field. Valid values are copied into formData so the form shows them again;
// problems become messages, and the field gets Bootstrap's is-invalid class.
const validateRequest = function (body, formDataErrorObject) {
    const { formData, formErrors } = formDataErrorObject;
    const amount = (body.convertTemperature ?? '').toString().trim();

    if (amount === '') {
        formErrors.messages.push('You must enter an amount to convert.');
        formErrors.convertClass = 'is-invalid';
    } else if (!Number.isFinite(Number(amount))) {
        formData.amountToConvert = amount;
        formErrors.messages.push('The amount to convert must be a number.');
        formErrors.convertClass = 'is-invalid';
    } else {
        formData.amountToConvert = amount;
    }

    // Only accept the four real choices (not anything else a crafted request might send).
    const unitFor = (value) => (Object.hasOwn(UNITS, value) ? UNITS[value] : null);
    const from = unitFor(body.fromRadios);
    const to = unitFor(body.toRadios);

    if (from) {
        formData.fromUnit[from.key] = 'checked';
    } else {
        formErrors.messages.push("You must choose a 'From' unit.");
        formErrors.fromClass = 'is-invalid';
    }

    if (to) {
        formData.toUnit[to.key] = 'checked';
    } else {
        formErrors.messages.push("You must choose a 'To' unit.");
        formErrors.toClass = 'is-invalid';
    }

    if (from && to && from === to) {
        formErrors.messages.push('You must choose two different units to convert between.');
        formErrors.fromClass = 'is-invalid';
        formErrors.toClass = 'is-invalid';
    }
};
