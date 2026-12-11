import json, sys
from fee import late_fee

if __name__ == "__main__":
    print(json.dumps(late_fee(json.load(sys.stdin))))
