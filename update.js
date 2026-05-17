const fs = require('fs');
const path = require('path');
const execSync = require('child_process').execSync;

function extractComments(filePath) {
    var buffer = fs.readFileSync(filePath);

    // Ищем "\xFF\xFE"
    var pos = 0;
    while (pos < buffer.length - 1) {
        if (buffer[pos] === 0xFF && buffer[pos + 1] === 0xFE) {
            pos += 2; // Пропускаем "\xFF\xFE"
            break;
        }
        pos++;
		if(pos > 100) return null;
    }

    if (pos >= buffer.length - 1) return null;

    // Читаем 2 байта длины
    var length = buffer[pos]*256 + buffer[pos+1] -2; // little-endian
    pos += 2;

    // Читаем данные длиной length
    var data = buffer.subarray(pos, pos + length).toString('utf8');;

	if(data.length < 10) return null;

	return data;
}

// Извлечение комментариев из всех JPEG файлов
function processFolder(folderPath, outputFile, level) {

	var files = fs.readdirSync(folderPath);
	var comments = [];
	var data = [];

	for(var file of files) {
		var filePath = path.join(folderPath, file);

		var stat = fs.statSync(filePath);
		if (stat.isDirectory()) {
			if(level-1 > 0) processFolder(filePath, outputFile+'/'+file, level-1);
			continue;
		}

		var comment = extractComments(filePath);
		if (comment) {

			comment = comment.replace(/Model:.*/s, '');

			if(comments.indexOf(comment) !== -1) {
				// console.warn('double - '+file);
				continue;
			}

			comments.push(comment);

			data.push("# file: "+file);
			data.push("comment=\""+comment+"\"\n");
			// break;
		}
	};

	if(data.length)
	{
		// Сохраняем комментарии в файл
		var json_file = outputFile.replace('+','').replace(/ /g, '_')+'.txt';
		fs.writeFileSync(json_file, data.join("\n")); // JSON.stringify(comments, null, 2));
		execSync(`gzip -f ${json_file}`);
		console.log(`Saved and compressed ${comments.length} comments into `+json_file+'.gz');
	}

}

// Пример вызова функции
processFolder('/home/saemon/Images/Pollinations', 'pollinations', 1);
processFolder('/home/saemon/Images/Dezgo.com', 'dezgo', 2);
processFolder('/home/saemon/Images/FusionBrain.ai', 'fusionbrain', 1);
processFolder('/home/saemon/Images/YandexART', 'yandexart', 1);