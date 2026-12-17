
from sudachipy import tokenizer
from sudachipy import dictionary

import sys

sys.stdout.reconfigure(encoding='utf-8')

tokenizer_obj = dictionary.Dictionary().tokenizer()

mode = tokenizer.Tokenizer.SplitMode.A

textArg = tokenizer_obj.tokenize(sys.argv[1], mode)

for token in textArg:
    print(
        token, token.part_of_speech()
    )

