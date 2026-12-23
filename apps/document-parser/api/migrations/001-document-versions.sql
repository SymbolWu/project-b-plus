CREATE TABLE document_versions (
  id uuid PRIMARY KEY,
  sha256 text NOT NULL UNIQUE CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  original_filename text NOT NULL,
  byte_size integer NOT NULL CHECK (byte_size > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE document_parses (
  document_version_id uuid NOT NULL REFERENCES document_versions (id),
  parser_version text NOT NULL,
  paragraphs jsonb NOT NULL CHECK (jsonb_typeof(paragraphs) = 'array'),
  parsed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (document_version_id, parser_version)
);
