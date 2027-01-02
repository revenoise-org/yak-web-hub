import type { MessageTemplate } from "@/lib/data/types";

/** Plantillas con las que empieza el Hub. Solo enlaces públicos. */
export const messages: MessageTemplate[] = [
  { id: "msg-whatsapp", title: "Escríbenos por WhatsApp", message: "¡Hola! Para una mejor comunicación, escríbenos por WhatsApp aquí: rsv.yakbacalar.com/hello" },
  { id: "msg-volunteering", title: "Voluntariado", message: "¡Hola! Para voluntariado, puedes escribir a nuestra encargada aquí: rsv.yakbacalar.com/volunteering" },
];
