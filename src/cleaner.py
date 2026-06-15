import re

def sanitize_phone(raw: str, country_code: str) -> tuple[str | None, str | None]:
    """
    Retorna (numero_e164, None) si válido.
    Retorna (None, motivo_descarte) si inválido.
    country_code: 'CO' | 'MX'
    """
    if raw is None:
        return None, "Estructura Inválida"
    
    # 1. Convert to string and remove .0 suffix
    val = str(raw).strip()
    if val.endswith('.0'):
        val = val[:-2]
        
    # 2. Remove spaces, dashes, dots, parentheses, plus, and alpha
    val = re.sub(r'[ \-\.\(\)\+a-zA-Z]', '', val)
    
    # Identify and validate core according to geographic rule
    if country_code == 'CO':
        # Green Holds Colombia & Flora Vap Colombia
        # Core: exactly 10 digits, first digit 3
        # If 12 digits and starts with 57, extract last 10
        if len(val) == 12 and val.startswith('57'):
            val = val[2:]
            
        if len(val) == 10 and val.startswith('3') and val.isdigit():
            return f"57{val}", None
        else:
            return None, "Estructura Inválida"
            
    elif country_code == 'MX':
        # Green Holds México
        # Remove 044 / 045 prefix if present before core
        # Note: core must be exactly 10 digits.
        if val.startswith('044') and len(val) == 13:
            val = val[3:]
        elif val.startswith('045') and len(val) == 13:
            val = val[3:]
            
        if len(val) == 10 and val.isdigit():
            return f"52{val}", None
        else:
            return None, "Estructura Inválida"
            
    return None, "Estructura Inválida"
