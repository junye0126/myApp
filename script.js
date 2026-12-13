const API = 'https://www.thecocktaildb.com/api/json/v1/1/search.php?s=';

$('#searchBtn').on('click', async function () {
  const keyword = $('#searchInput').val().trim();

  // 아무것도 입력하지 않았다면? -> 검색어를 입력해주세요 출력
  if (keyword === '') {
    $('#result').text('검색어를 입력해주세요.');
    return;
  }

  // 로딩
  $('#result').text('칵테일로딩중');

  try {
    const res = await fetch(API + keyword);
    const data = await res.json();

    // 검색 결과가 없다면? -> (API는 결과가 없으면 null)
    if (data.drinks === null) {
      $('#result').text('검색 결과가 없습니다.');
      return;
    }

    // 카드 만들어서 화면에 붙이기
    $('#result').empty();
    data.drinks.forEach(function (drink) {
      const card = $('<div class="card"></div>');
      card.append('<img src="' + drink.strDrinkThumb + '" alt="' + drink.strDrink + '">');
      card.append('<h3>' + drink.strDrink + '</h3>');
      card.append('<p>' + drink.strCategory + '</p>');
      $('#result').append(card);
    });
  } catch (err) {
    // 요청 실패
    $('#result').text('불러오기에 실패했습니다.');
  }
});