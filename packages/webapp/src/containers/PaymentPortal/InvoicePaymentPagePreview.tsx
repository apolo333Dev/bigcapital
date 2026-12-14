import { InvoicePaymentPage, PaymentPageProps } from './PaymentPage';
import { App } from '@/constants/app';

export interface InvoicePaymentPagePreviewProps
  extends Partial<PaymentPageProps> {}

/**
 * Renders a sample preview of the customer invoice payment page using the configured company name.
 */
export function InvoicePaymentPagePreview(
  props: InvoicePaymentPagePreviewProps,
) {
  return (
    <InvoicePaymentPage
      paidAmount={'$1,000.00'}
      dueDate={'20 Sep 2024'}
      total={'$1,000.00'}
      subtotal={'$1,000.00'}
      dueAmount={'$1,000.00'}
      customerName={'Ahmed Bouhuolia'}
      organizationName={App.company_name}
      invoiceNumber={'INV-000001'}
      companyLogoUri={' '}
      organizationAddress={' '}
      {...props}
    />
  );
}
