// @ts-nocheck
import printValue from '../printValue';

export const locale = {
  mixed: {
    default: '${path} é inválido',
    required: '${path} é um campo obrigatório',
    oneOf: '${path} deve ser um dos seguintes valores: ${values}',
    notOneOf: '${path} não deve ser um dos seguintes valores: ${values}',
    /**
     * Formats a Yup type mismatch validation message in European Portuguese.
     */
    notType: ({ path, type, value, originalValue }) => {
      let isCast = originalValue != null && originalValue !== value;
      let msg =
        `${path} deve ser do tipo \`${type}\`, ` +
        `mas o valor final foi: \`${printValue(value, true)}\`` +
        (isCast
          ? ` (convertido a partir do valor \`${printValue(originalValue, true)}\`).`
          : '.');

      if (value === null) {
        msg += `\n Se pretende utilizar "null" como valor vazio, certifique-se de marcar o esquema como \`.nullable()\``;
      }

      return msg;
    },
    defined: '${path} deve estar definido',
  },
  string: {
    length: '${path} deve ter exatamente ${length} caracteres',
    min: '${path} deve ter pelo menos ${min} caracteres',
    max: '${path} deve ter no máximo ${max} caracteres',
    matches: '${path} deve corresponder ao seguinte padrão: "${regex}"',
    email: '${path} deve ser um endereço de e-mail válido',
    url: '${path} deve ser um URL válido',
    trim: '${path} não deve conter espaços no início nem no fim',
    lowercase: '${path} deve estar em minúsculas',
    uppercase: '${path} deve estar em maiúsculas',
  },
  number: {
    min: '${path} deve ser maior ou igual a ${min}',
    max: '${path} deve ser menor ou igual a ${max}',
    lessThan: '${path} deve ser menor do que ${less}',
    moreThan: '${path} deve ser maior do que ${more}',
    notEqual: '${path} não deve ser igual a ${notEqual}',
    positive: '${path} deve ser um número positivo',
    negative: '${path} deve ser um número negativo',
    integer: '${path} deve ser um número inteiro',
  },
  date: {
    min: 'O campo ${path} deve ser posterior a ${min}',
    max: 'O campo ${path} deve ser anterior a ${max}',
  },
  boolean: {},
  object: {
    noUnknown:
      'O campo ${path} não pode conter chaves não especificadas na definição do objeto',
  },
  array: {
    min: 'O campo ${path} deve ter pelo menos ${min} elementos',
    max: 'O campo ${path} deve ter no máximo ${max} elementos',
  },
};
