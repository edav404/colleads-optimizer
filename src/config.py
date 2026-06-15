from pathlib import Path

# Paths
BASE_DIR = Path(__file__).parent.parent
DATA_DIR = BASE_DIR / "data"
INPUT_DIR = DATA_DIR / "input" / "por-filtrar"
BLACKLIST_PATH = DATA_DIR / "input" / "lista_negra.csv"
OUTPUT_DIR = DATA_DIR / "output"

# Categories of Discard Reasons
REASON_INVALID_STRUCTURE = "Estructura Inválida"
REASON_DUPLICATE = "Duplicado Global"
REASON_BLACKLISTED = "Excluido por Lista Negra"

# Search Keywords for Phone Column
PHONE_KEYWORDS = ["tel", "celular", "contacto", "phone", "móvil", "movil", "numero", "whatsapp"]
